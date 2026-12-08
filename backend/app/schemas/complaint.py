from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime

class ComplaintCreate(BaseModel):
    complaint_text: str = Field(..., min_length=5, description="Complaint text in English, Hindi, or Hinglish")
    latitude: float = Field(..., description="Latitude obtained from browser geolocation or map selection")
    longitude: float = Field(..., description="Longitude obtained from browser geolocation or map selection")
    formatted_address: Optional[str] = Field(None, description="Formatted street address from Google Geocoding")
    place_id: Optional[str] = Field(None, description="Google Place ID if available")
    locality: Optional[str] = Field("Indore Central", description="City area/locality")
    citizen_name: Optional[str] = None
    citizen_phone: Optional[str] = None
    image_url: Optional[str] = None

class ComplaintStatusUpdate(BaseModel):
    status: str # Submitted, In Progress, Investigating, Resolved

class ComplaintResponse(BaseModel):
    id: str
    complaint_text: str
    language: str
    category: str
    department_name: str
    sentiment: str
    sentiment_score: float
    urgency: str
    urgency_score: float
    urgency_reason: Optional[str] = None
    entities: Dict[str, Any] = {}
    latitude: float
    longitude: float
    formatted_address: Optional[str] = None
    place_id: Optional[str] = None
    locality: str
    cluster_id: Optional[int] = None
    status: str
    citizen_name: Optional[str] = None
    citizen_phone: Optional[str] = None
    image_url: Optional[str] = None
    is_demo: bool = False
    created_at: datetime
    updated_at: Optional[datetime] = None
    similar_complaints_count: Optional[int] = 0

    class Config:
        from_attributes = True

class ComplaintSubmissionResult(BaseModel):
    message: str
    complaint: ComplaintResponse
    similar_complaints_count: int
    cluster_title: Optional[str] = None
