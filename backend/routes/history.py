from flask import Blueprint, jsonify, current_app
from utils.database import get_history, is_db_reachable

history_bp = Blueprint('history', __name__)


@history_bp.route('/api/history', methods=['GET'])
def history():
    """Return the last 50 saved predictions, most recent first."""
    try:
        records = get_history(limit=50)
        return jsonify({
            'success': True,
            'predictions': records,
            'count': len(records)
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Failed to fetch history: {str(e)}'
        }), 500


@history_bp.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint — reports model and database status."""
    model_loaded = current_app.config.get('ML_MODEL') is not None
    encoder_loaded = current_app.config.get('ML_ENCODER') is not None
    columns_loaded = current_app.config.get('ML_COLUMNS') is not None
    db_reachable = is_db_reachable()

    all_ok = model_loaded and encoder_loaded and columns_loaded and db_reachable

    return jsonify({
        'success': True,
        'status': 'healthy' if all_ok else 'degraded',
        'checks': {
            'model_loaded': model_loaded,
            'encoder_loaded': encoder_loaded,
            'columns_loaded': columns_loaded,
            'database_reachable': db_reachable
        }
    }), 200 if all_ok else 503


@history_bp.route('/api/cities', methods=['GET'])
def cities():
    """Return the list of valid cities for the frontend dropdown."""
    valid_cities = current_app.config.get('VALID_CITIES', set())
    city_list = sorted(list(valid_cities))
    return jsonify({
        'success': True,
        'cities': city_list
    }), 200
