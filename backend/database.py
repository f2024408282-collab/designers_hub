import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Load environment variables from .env file
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
    # Convert old dialect postgres:// to postgresql:// for SQLAlchemy version 1.4+ or 2.0+ stability
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# Default fallback if DATABASE_URL environment parameter not yet configured in setting secrets
if not DATABASE_URL:
    DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/designdrop"

# Establish high performance connection pooling
engine = create_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Dependency override injector to fetch active database sessions in route handlers safely
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
