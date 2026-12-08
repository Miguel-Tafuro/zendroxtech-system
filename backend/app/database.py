import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://zendrox_user:Zendrox_UltraSecret_2026!@localhost:5432/zendroxtech_db"
)

# En Docker el host es db, en local es localhost
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def apply_migrations():
    """Ejecuta de forma idempotente y segura los scripts SQL de backend/migrations."""
    migrations_dir = Path(__file__).resolve().parent.parent / "migrations"
    if not migrations_dir.exists():
        return
    sql_files = sorted(migrations_dir.glob("*.sql"))
    if not sql_files:
        return
    raw_conn = engine.raw_connection()
    try:
        with raw_conn.cursor() as cur:
            for sql_file in sql_files:
                sql_content = sql_file.read_text(encoding="utf-8")
                if sql_content.strip():
                    cur.execute(sql_content)
        raw_conn.commit()
    except Exception:
        raw_conn.rollback()
        raise
    finally:
        raw_conn.close()
