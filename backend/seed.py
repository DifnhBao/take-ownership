"""CLI entry point for resetting the sample database."""
from app.seed_data import seed_database

if __name__ == "__main__":
    seed_database()
