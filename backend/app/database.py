import os
from pathlib import Path
from urllib.parse import quote_plus

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Always load the .env file located in backend/, regardless of launch directory.
BACKEND_ENV_FILE = Path(__file__).resolve().parents[1] / '.env'
load_dotenv(dotenv_path=BACKEND_ENV_FILE)

DB_SERVER = os.getenv('DB_SERVER')
DB_NAME = os.getenv('DB_NAME')
DB_DRIVER = os.getenv('DB_DRIVER')

missing_settings = [
    setting_name
    for setting_name, setting_value in (
        ('DB_SERVER', DB_SERVER),
        ('DB_NAME', DB_NAME),
        ('DB_DRIVER', DB_DRIVER),
    )
    if not setting_value
]

if missing_settings:
    raise RuntimeError(
        'Missing database settings in backend/.env: '
        + ', '.join(missing_settings)
    )

connection_string = (
    f'DRIVER={{{DB_DRIVER}}};'
    f'SERVER={DB_SERVER};'
    f'DATABASE={DB_NAME};'
    'Trusted_Connection=yes;'
    'Encrypt=yes;'
    'TrustServerCertificate=yes;'
)

DATABASE_URL = (
    'mssql+pyodbc:///?odbc_connect='
    + quote_plus(connection_string)
)

engine = create_engine(
    DATABASE_URL,
    echo=False,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
