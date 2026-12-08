from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey
from app.core.database import Base

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(String(50), primary_key=True, index=True) # e.g. CV-102948
    complaint_text = Column(Text, nullable=False)
    
    # NLP extracted and predicted fields
    language = Column(String(50), default="English", index=True) # Hindi, English, Hinglish, Mixed
    category = Column(String(100), default="Other", index=True) # Water Supply, Roads, Sanitation, etc.
    department_name = Column(String(100), default="Municipal Corporation")
    
    sentiment = Column(String(50), default="Negative", index=True) # Negative, Neutral, Positive
    sentiment_score = Column(Float, default=-0.5)
    
    urgency = Column(String(50), default="Medium", index=True) # Critical, High, Medium, Low
    urgency_score = Column(Float, default=0.5)
    urgency_reason = Column(Text, nullable=True)
    
    entities_json = Column(Text, default="{}") # locations, durations, services
    embedding_json = Column(Text, nullable=True) # 384-dimensional dense float vector in JSON format
    
    # Geographic location fields (from Browser Geolocation + Google Geocoding/Maps)
    latitude = Column(Float, nullable=False, index=True)
    longitude = Column(Float, nullable=False, index=True)
    formatted_address = Column(Text, nullable=True)
    place_id = Column(String(255), nullable=True)
    locality = Column(String(100), default="Indore Central", index=True)
    
    # Cluster association
    cluster_id = Column(Integer, nullable=True, index=True)
    
    # Lifecycle & status
    status = Column(String(50), default="Submitted", index=True) # Submitted, In Progress, Investigating, Resolved
    citizen_name = Column(String(100), nullable=True)
    citizen_phone = Column(String(50), nullable=True)
    image_url = Column(String(255), nullable=True)
    is_demo = Column(Boolean, default=False, index=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
