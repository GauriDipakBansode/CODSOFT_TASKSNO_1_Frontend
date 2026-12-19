
from pathlib import Path

from alembic import command
from alembic.config import Config


def migrate_database():
    config_path = Path(__file__).resolve().parents[1] / "alembic.ini"
    config = Config(str(config_path))
    command.upgrade(config, "head")

if __name__ == "__main__":
    migrate_database()
