import warnings
import numpy as np
import pandas as pd
from flask import Blueprint, request, jsonify, current_app

# Suppress sklearn version mismatch warnings (model trained on 1.8.0, running on 1.9.0)
warnings.filterwarnings('ignore', category=UserWarning, module='sklearn')

from utils.database import save_prediction

predict_bp = Blueprint('predict', __name__)


def format_indian_rupees(amount):
    """Format a number in Indian numbering style (e.g., 72,50,000).
    
    Indian system: last 3 digits grouped, then groups of 2.
    Example: 7250000 -> 72,50,000
    """
    amount = int(round(amount))
    if amount < 0:
        return '-' + format_indian_rupees(-amount)

    s = str(amount)
    if len(s) <= 3:
        return s

    # Last 3 digits
    last3 = s[-3:]
    remaining = s[:-3]

    # Group remaining digits in pairs from right
    groups = []
    while len(remaining) > 2:
        groups.append(remaining[-2:])
        remaining = remaining[:-2]
    if remaining:
        groups.append(remaining)

    groups.reverse()
    return ','.join(groups) + ',' + last3


def compute_confidence_and_range(model, input_row):
    """Compute confidence score and price range from individual tree predictions.
    
    Args:
        model: trained RandomForestRegressor
        input_row: DataFrame with model input features
    
    Returns:
        tuple: (confidence_score, price_min_lacs, price_max_lacs, tree_predictions)
    """
    # Get predictions from all individual trees
    tree_predictions = np.array([
        tree.predict(input_row)[0] for tree in model.estimators_
    ])

    mean_pred = np.mean(tree_predictions)
    std_dev = np.std(tree_predictions)

    # Coefficient of variation -> confidence
    # Lower CV = higher confidence
    if mean_pred > 0:
        cv = std_dev / mean_pred
        confidence = max(0, min(100, (1 - cv) * 100))
    else:
        confidence = 0

    # Price range from 10th and 90th percentiles
    price_min = float(np.percentile(tree_predictions, 10))
    price_max = float(np.percentile(tree_predictions, 90))

    return round(confidence, 1), price_min, price_max


def compute_feature_importance(model, columns):
    """Group feature importances into readable categories.
    
    Categories:
    - Location: all CITY_* columns, LONGITUDE, LATITUDE
    - Size & Layout: SQUARE_FT, BHK_NO, BHK_OR_RK_*
    - Construction Status: UNDER_CONSTRUCTION, RERA
    - Listing Type: POSTED_BY_*, RESALE
    
    Returns:
        dict with category names as keys and percentage values
    """
    importances = model.feature_importances_

    categories = {
        'Location': 0.0,
        'Size & Layout': 0.0,
        'Construction Status': 0.0,
        'Listing Type': 0.0
    }

    for col, imp in zip(columns, importances):
        if col.startswith('CITY_') or col in ('LONGITUDE', 'LATITUDE'):
            categories['Location'] += imp
        elif col in ('SQUARE_FT', 'BHK_NO') or col.startswith('BHK_OR_RK_'):
            categories['Size & Layout'] += imp
        elif col in ('UNDER_CONSTRUCTION', 'RERA'):
            categories['Construction Status'] += imp
        elif col.startswith('POSTED_BY_') or col == 'RESALE':
            categories['Listing Type'] += imp

    # Normalize to percentages
    total = sum(categories.values())
    if total > 0:
        categories = {k: round((v / total) * 100, 1) for k, v in categories.items()}

    return categories


@predict_bp.route('/api/predict', methods=['POST'])
def predict():
    """Handle prediction requests.
    
    Expects JSON body with at minimum: BHK_NO, SQUARE_FT, CITY
    Optional fields use sensible defaults.
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': 'Request body must be JSON'
            }), 400

        # --- Validate required fields ---
        required_fields = ['BHK_NO', 'SQUARE_FT', 'CITY']
        missing = [f for f in required_fields if f not in data or data[f] is None]
        if missing:
            return jsonify({
                'success': False,
                'error': f'Missing required fields: {", ".join(missing)}'
            }), 400

        # --- Extract and validate inputs ---
        try:
            bhk_no = int(data['BHK_NO'])
            if bhk_no < 1:
                raise ValueError('BHK_NO must be at least 1')
        except (ValueError, TypeError) as e:
            return jsonify({
                'success': False,
                'error': f'Invalid BHK_NO: {str(e)}'
            }), 400

        try:
            square_ft = float(data['SQUARE_FT'])
            if square_ft <= 0:
                raise ValueError('SQUARE_FT must be positive')
        except (ValueError, TypeError) as e:
            return jsonify({
                'success': False,
                'error': f'Invalid SQUARE_FT: {str(e)}'
            }), 400

        city = str(data['CITY']).strip()
        posted_by = str(data.get('POSTED_BY', 'Owner')).strip()
        bhk_or_rk = str(data.get('BHK_OR_RK', 'BHK')).strip()
        under_construction = int(data.get('UNDER_CONSTRUCTION', 0))
        rera = int(data.get('RERA', 0))
        resale = int(data.get('RESALE', 1))

        # Validate enum values
        if posted_by not in ('Owner', 'Dealer', 'Builder'):
            return jsonify({
                'success': False,
                'error': f'Invalid POSTED_BY: must be Owner, Dealer, or Builder'
            }), 400

        if bhk_or_rk not in ('BHK', 'RK'):
            return jsonify({
                'success': False,
                'error': f'Invalid BHK_OR_RK: must be BHK or RK'
            }), 400

        # --- Load model artifacts from app config ---
        model = current_app.config['ML_MODEL']
        encoder = current_app.config['ML_ENCODER']
        model_columns = current_app.config['ML_COLUMNS']
        valid_cities = current_app.config['VALID_CITIES']
        city_coords = current_app.config['CITY_COORDS']

        # --- City mapping ---
        original_city = city
        if city not in valid_cities:
            city = 'Other'

        # --- Coordinate lookup ---
        coords = city_coords.get(city, city_coords.get('Other', city_coords.get('__default__')))
        latitude = coords['LATITUDE']
        longitude = coords['LONGITUDE']

        # --- One-hot encode categorical columns ---
        # Encoder expects: [[POSTED_BY, BHK_OR_RK, CITY]]
        cat_input = [[posted_by, bhk_or_rk, city]]
        encoded = encoder.transform(cat_input)
        # Handle both sparse matrix (older sklearn) and dense ndarray (newer sklearn)
        if hasattr(encoded, 'toarray'):
            encoded = encoded.toarray()

        # --- Build numerical features (exact order from columns.pkl) ---
        # columns.pkl order: UNDER_CONSTRUCTION, RERA, BHK_NO, SQUARE_FT, RESALE, LONGITUDE, LATITUDE
        numerical = np.array([[
            under_construction, rera, bhk_no, square_ft, resale, longitude, latitude
        ]])

        # --- Concatenate numerical + encoded ---
        full_input = np.concatenate([numerical, encoded], axis=1)

        # --- Create DataFrame and reindex to match model column order ---
        # The encoder produces columns like POSTED_BY_Builder, POSTED_BY_Dealer, etc.
        encoder_feature_names = encoder.get_feature_names_out(['POSTED_BY', 'BHK_OR_RK', 'CITY'])
        numerical_names = ['UNDER_CONSTRUCTION', 'RERA', 'BHK_NO', 'SQUARE_FT', 'RESALE', 'LONGITUDE', 'LATITUDE']
        all_col_names = numerical_names + list(encoder_feature_names)

        input_df = pd.DataFrame(full_input, columns=all_col_names)
        input_df = input_df.reindex(columns=model_columns, fill_value=0)

        # --- Predict ---
        price_lacs = float(model.predict(input_df)[0])
        price_rupees = price_lacs * 100000

        # --- Confidence & range ---
        confidence, price_min_lacs, price_max_lacs = compute_confidence_and_range(model, input_df)

        # --- Feature importance ---
        feature_importance = compute_feature_importance(model, model_columns)

        # --- Build response ---
        result = {
            'price_lacs': round(price_lacs, 2),
            'price_rupees': round(price_rupees, 2),
            'price_formatted': f'₹{round(price_lacs, 1)} Lacs',
            'price_rupees_formatted': f'₹{format_indian_rupees(price_rupees)}',
            'confidence_score': confidence,
            'price_range': {
                'min_lacs': round(price_min_lacs, 2),
                'max_lacs': round(price_max_lacs, 2),
                'min_rupees': round(price_min_lacs * 100000, 2),
                'max_rupees': round(price_max_lacs * 100000, 2)
            },
            'feature_importance': feature_importance
        }

        input_summary = {
            'CITY': original_city,
            'CITY_MAPPED': city,
            'BHK_NO': bhk_no,
            'SQUARE_FT': square_ft,
            'POSTED_BY': posted_by,
            'BHK_OR_RK': bhk_or_rk,
            'UNDER_CONSTRUCTION': under_construction,
            'RERA': rera,
            'RESALE': resale
        }

        # --- Save to database ---
        try:
            prediction_id = save_prediction(input_summary, result)
        except Exception as db_err:
            # Don't fail the prediction if DB write fails
            print(f'Warning: Failed to save prediction to database: {db_err}')
            prediction_id = None

        return jsonify({
            'success': True,
            'prediction': result,
            'input_summary': input_summary,
            'prediction_id': prediction_id
        }), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': f'Prediction failed: {str(e)}'
        }), 500
