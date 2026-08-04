import os
import sys
import pickle
import warnings

# Suppress sklearn version mismatch warnings
warnings.filterwarnings('ignore', category=UserWarning, module='sklearn')

from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from utils.database import init_db
from routes.predict import predict_bp
from routes.history import history_bp


def create_app():
    """Create and configure the Flask application."""
    app = Flask(__name__)

    # Enable CORS for all /api/* routes
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # --- Load ML model artifacts ---
    model_dir = os.path.join(os.path.dirname(__file__), 'model')

    try:
        print('Loading ML model artifacts...')

        with open(os.path.join(model_dir, 'model.pkl'), 'rb') as f:
            app.config['ML_MODEL'] = pickle.load(f)
        print(f'  [OK] Model loaded ({len(app.config["ML_MODEL"].estimators_)} estimators)')

        with open(os.path.join(model_dir, 'encoder.pkl'), 'rb') as f:
            app.config['ML_ENCODER'] = pickle.load(f)
        print('  [OK] Encoder loaded')

        with open(os.path.join(model_dir, 'columns.pkl'), 'rb') as f:
            app.config['ML_COLUMNS'] = pickle.load(f)
        print(f'  [OK] Columns loaded ({len(app.config["ML_COLUMNS"])} features)')

        with open(os.path.join(model_dir, 'valid_cities.pkl'), 'rb') as f:
            app.config['VALID_CITIES'] = pickle.load(f)
        print(f'  [OK] Valid cities loaded ({len(app.config["VALID_CITIES"])} cities)')

        with open(os.path.join(model_dir, 'city_coords.pkl'), 'rb') as f:
            app.config['CITY_COORDS'] = pickle.load(f)
        print(f'  [OK] City coordinates loaded ({len(app.config["CITY_COORDS"])} entries)')

        print('All ML artifacts loaded successfully!')

    except FileNotFoundError as e:
        print(f'ERROR: Model file not found: {e}', file=sys.stderr)
        print('Make sure all model files are in the backend/model/ directory.', file=sys.stderr)
        app.config['ML_MODEL'] = None
        app.config['ML_ENCODER'] = None
        app.config['ML_COLUMNS'] = None
        app.config['VALID_CITIES'] = set()
        app.config['CITY_COORDS'] = {}

    except Exception as e:
        print(f'ERROR: Failed to load model artifacts: {e}', file=sys.stderr)
        app.config['ML_MODEL'] = None
        app.config['ML_ENCODER'] = None
        app.config['ML_COLUMNS'] = None
        app.config['VALID_CITIES'] = set()
        app.config['CITY_COORDS'] = {}

    # --- Initialize database ---
    try:
        init_db()
        print('Database initialized successfully!')
    except Exception as e:
        print(f'ERROR: Failed to initialize database: {e}', file=sys.stderr)

    # --- Register blueprints ---
    app.register_blueprint(predict_bp)
    app.register_blueprint(history_bp)

    return app


# Create application instance at module level for WSGI servers (Gunicorn)
app = create_app()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', os.environ.get('FLASK_PORT', 5000)))
    debug = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'
    print(f'\nStarting GharValue API on port {port}...')
    app.run(host='0.0.0.0', port=port, debug=debug)
