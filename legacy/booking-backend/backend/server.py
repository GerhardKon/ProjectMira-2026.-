import logging
import os
import json
from typing import List
from datetime import datetime, timezone

from fastapi import APIRouter, FastAPI, HTTPException
from starlette.middleware.cors import CORSMiddleware

from models import (
    StatusCheck,
    StatusCheckCreate,
    Booking,
    BookingCreate,
    BookingUpdate,
)
from utils import serialize_document, deserialize_document
from database import get_db, get_client

# Create the main app without a prefix
app = FastAPI(
    title="MIRA Booking API",
    description="A simple booking system API",
    version="1.0.0"
)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Database instance
db = get_db()

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Serialize document for MongoDB
    doc = serialize_document(status_obj.model_dump())
    
    await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    return [StatusCheck(**deserialize_document(check)) for check in status_checks]


# --- Booking endpoints ---

@api_router.post("/bookings", response_model=Booking)
async def create_booking(input: BookingCreate):
    booking_dict = input.model_dump()
    booking_obj = Booking(**booking_dict)

    # Serialize document for MongoDB
    doc = serialize_document(booking_obj.model_dump())
    await db.bookings.insert_one(doc)
    return booking_obj


@api_router.get("/bookings", response_model=List[Booking])
async def list_bookings():
    docs = await db.bookings.find({}, {"_id": 0}).to_list(1000)
    return [Booking(**deserialize_document(doc)) for doc in docs]


@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str):
    doc = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Booking not found")
    return Booking(**deserialize_document(doc))


@api_router.put("/bookings/{booking_id}", response_model=Booking)
async def update_booking(booking_id: str, input: BookingUpdate):
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    # Serialize datetime fields in update data
    serialized_update = serialize_document(update_data)

    result = await db.bookings.update_one({"id": booking_id}, {"$set": serialized_update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")

    return await get_booking(booking_id)


@api_router.delete("/bookings/{booking_id}")
async def delete_booking(booking_id: str):
    result = await db.bookings.delete_one({"id": booking_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"status": "deleted"}

# Include the router in the main app
app.include_router(api_router)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def _debug_log(hypothesis_id: str, location: str, message: str, data: dict):
    # #region agent log
    payload = {
        "sessionId": "e22cbf",
        "runId": "pre-fix",
        "hypothesisId": hypothesis_id,
        "location": location,
        "message": message,
        "data": data,
        "timestamp": int(datetime.now(timezone.utc).timestamp() * 1000),
    }
    with open("/Users/aeroad/Desktop/MIRA/ProjectMira-main/.cursor/debug-e22cbf.log", "a", encoding="utf-8") as f:
        f.write(json.dumps(payload, ensure_ascii=True) + "\n")
    # #endregion

@app.on_event("startup")
async def debug_startup_probe():
    _debug_log(
        "H1",
        "backend/server.py:138",
        "Backend startup reached",
        {
            "cwd": os.getcwd(),
            "mongo_url_set": bool(os.getenv("MONGO_URL")),
            "db_name_set": bool(os.getenv("DB_NAME")),
        },
    )

@app.on_event("shutdown")
async def shutdown_db_client():
    """Close database connection on shutdown."""
    get_client().close()