import uuid
from datetime import datetime, timezone

from pydantic import BaseModel, ConfigDict, Field


class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


# Models for booking system
class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    start_time: datetime
    end_time: datetime | None = None
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BookingCreate(BaseModel):
    customer_name: str
    start_time: datetime
    end_time: datetime | None = None


class BookingUpdate(BaseModel):
    customer_name: str | None = None
    start_time: datetime | None = None
    end_time: datetime | None = None
    status: str | None = None

