"""
Database configuration and connection management for MIRA Backend
"""

import logging
import os
from pathlib import Path
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

logger = logging.getLogger(__name__)

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# Database configuration
mongo_url = os.getenv("MONGO_URL", "mongodb://127.0.0.1:27017")
db_name = os.getenv("DB_NAME", "mira_db")

if "MONGO_URL" not in os.environ or "DB_NAME" not in os.environ:
    logger.warning(
        "Using default MongoDB settings (MONGO_URL/DB_NAME are not set): %s / %s",
        mongo_url,
        db_name,
    )

_client = AsyncIOMotorClient(mongo_url)
_db = _client[db_name]

def get_client() -> AsyncIOMotorClient:
    """Get MongoDB client instance."""
    return _client

def get_db():
    """Get MongoDB database instance."""
    return _db
