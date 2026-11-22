import os
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.engine import Engine
from backend.app.core.config import settings

# Ensure data directory exists
db_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../data/database"))
os.makedirs(db_dir, exist_ok=True)

# Normalise database URL for local execution
db_url = settings.DATABASE_URL
if db_url.startswith("sqlite:///./"):
    abs_db_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../", db_url.replace("sqlite:///./", "")))
    db_url = f"sqlite:///{abs_db_path}"

# SQLite requires specific connection arguments for multi-threading
connect_args = {"check_same_thread": False} if "sqlite" in db_url else {}

engine = create_engine(
    db_url,
    connect_args=connect_args,
    pool_pre_ping=True,
    echo=False
)

# Enable SQLite Write-Ahead Logging (WAL) and foreign keys enforcement
if "sqlite" in db_url:
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL")
        cursor.execute("PRAGMA synchronous=NORMAL")
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.execute("PRAGMA busy_timeout=5000")
        cursor.close()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """Dependency that yields an isolated database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
