import os
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv

load_dotenv()

db = SQLAlchemy()

def init_db(app):
    # Default to a local postgres url if not set, or sqlite for fallback if really needed (but we aim for postgres)
    # User asked for Postgres, so we default to a typical local postgres string or expect env var
    # Example: postgresql://postgres:password@localhost:5432/ngo_reports
    database_url = os.getenv('DATABASE_URL', 'postgresql://postgres:Ankitha%40123@localhost:5432/ngo_reports')
    
    app.config['SQLALCHEMY_DATABASE_URI'] = database_url
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    db.init_app(app)
