import os
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

BASE_DIR = Path(__file__).resolve().parent

# .env ищем рядом с этим файлом, а не в папке, откуда запущен uvicorn
load_dotenv(BASE_DIR / ".env")

# Если адрес базы не задан — используем SQLite-файл back/database
DATABASE_URL = os.getenv("DATABASE") or f"sqlite:///{(BASE_DIR / 'database').as_posix()}"

engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


class Base(DeclarativeBase):
    pass
