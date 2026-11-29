"""
Приводит базу к последней версии схемы.

- базы нет           -> SQLite создаёт файл, миграции создают таблицы;
- база без alembic   -> таблицы уже есть (созданы раньше вручную), помечаем её
                        текущей версией, чтобы не пытаться создать их повторно;
- база отстаёт       -> применяются только недостающие миграции;
- база актуальна     -> ничего не делается.
"""
from pathlib import Path

from alembic import command
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import inspect

from database import engine, DATABASE_URL

BASE_DIR = Path(__file__).resolve().parent
APP_TABLES = {"analyzer", "reagent"}


def main() -> None:
    cfg = Config(str(BASE_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(BASE_DIR / "alembic"))
    heads = set(ScriptDirectory.from_config(cfg).get_heads())

    with engine.connect() as conn:
        tables = set(inspect(conn).get_table_names())
        current = set(MigrationContext.configure(conn).get_current_heads())

    print(f"[migrate] база: {DATABASE_URL}")

    if tables & APP_TABLES and "alembic_version" not in tables:
        print("[migrate] таблицы есть, но версия миграций не записана — помечаем как head")
        command.stamp(cfg, "head")
        current = heads

    if current == heads:
        print(f"[migrate] схема актуальна ({', '.join(sorted(heads)) or 'нет миграций'})")
        return

    print(f"[migrate] обновление: {', '.join(sorted(current)) or 'пустая база'} -> {', '.join(sorted(heads))}")
    command.upgrade(cfg, "head")
    print("[migrate] готово")


if __name__ == "__main__":
    main()
