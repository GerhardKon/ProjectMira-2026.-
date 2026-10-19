"""
Utility functions for MIRA Backend
"""

import datetime
from typing import Dict, Any


def serialize_datetime(dt: datetime.datetime) -> str:
    """Convert datetime to ISO string for MongoDB storage."""
    return dt.isoformat()


def deserialize_datetime(dt_str: str) -> datetime.datetime:
    """Convert ISO string back to datetime object."""
    return datetime.datetime.fromisoformat(dt_str)


def serialize_document(doc: Dict[str, Any]) -> Dict[str, Any]:
    """Serialize datetime fields in document for MongoDB."""
    serialized = doc.copy()
    for key, value in serialized.items():
        if isinstance(value, datetime.datetime):
            serialized[key] = serialize_datetime(value)
    return serialized


def deserialize_document(doc: Dict[str, Any]) -> Dict[str, Any]:
    """Deserialize datetime fields in document from MongoDB."""
    deserialized = doc.copy()
    for key, value in deserialized.items():
        if isinstance(value, str):
            try:
                deserialized[key] = deserialize_datetime(value)
            except (ValueError, TypeError):
                pass  # Keep original value if not a datetime string
    return deserialized
