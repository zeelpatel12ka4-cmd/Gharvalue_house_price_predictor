import sqlite3
import json
import os
from datetime import datetime


def get_db_path():
    """Get database path from environment or default."""
    return os.environ.get('DATABASE_PATH', 'predictions.db')


def get_connection():
    """Create and return a database connection."""
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize the database and create tables if they don't exist."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            city TEXT NOT NULL,
            bhk_no INTEGER NOT NULL,
            square_ft REAL NOT NULL,
            posted_by TEXT DEFAULT 'Owner',
            bhk_or_rk TEXT DEFAULT 'BHK',
            under_construction INTEGER DEFAULT 0,
            rera INTEGER DEFAULT 0,
            resale INTEGER DEFAULT 1,
            predicted_price_lacs REAL NOT NULL,
            predicted_price_rupees REAL NOT NULL,
            confidence_score REAL,
            price_range_min REAL,
            price_range_max REAL,
            feature_importance TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()


def save_prediction(input_data, result):
    """Save a prediction to the database.
    
    Args:
        input_data: dict of input fields
        result: dict with prediction results
    """
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO predictions (
            city, bhk_no, square_ft, posted_by, bhk_or_rk,
            under_construction, rera, resale,
            predicted_price_lacs, predicted_price_rupees,
            confidence_score, price_range_min, price_range_max,
            feature_importance, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        input_data.get('CITY', 'Unknown'),
        input_data.get('BHK_NO', 0),
        input_data.get('SQUARE_FT', 0),
        input_data.get('POSTED_BY', 'Owner'),
        input_data.get('BHK_OR_RK', 'BHK'),
        input_data.get('UNDER_CONSTRUCTION', 0),
        input_data.get('RERA', 0),
        input_data.get('RESALE', 1),
        result.get('price_lacs', 0),
        result.get('price_rupees', 0),
        result.get('confidence_score', 0),
        result.get('price_range', {}).get('min_lacs', 0),
        result.get('price_range', {}).get('max_lacs', 0),
        json.dumps(result.get('feature_importance', {})),
        datetime.utcnow().isoformat()
    ))
    conn.commit()
    prediction_id = cursor.lastrowid
    conn.close()
    return prediction_id


def get_history(limit=50):
    """Fetch the last N predictions, most recent first.
    
    Args:
        limit: Maximum number of records to return (default 50)
    
    Returns:
        List of prediction records as dicts
    """
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT * FROM predictions
        ORDER BY created_at DESC
        LIMIT ?
    ''', (limit,))
    rows = cursor.fetchall()
    conn.close()

    results = []
    for row in rows:
        record = dict(row)
        # Parse feature_importance back from JSON string
        if record.get('feature_importance'):
            try:
                record['feature_importance'] = json.loads(record['feature_importance'])
            except (json.JSONDecodeError, TypeError):
                record['feature_importance'] = {}
        results.append(record)

    return results


def is_db_reachable():
    """Check if the database is accessible."""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT 1')
        conn.close()
        return True
    except Exception:
        return False
