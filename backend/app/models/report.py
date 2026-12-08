from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime
from app.core.database import Base

class Report(Base):
    __tablename__ = "reports"

    id = Column(String(50), primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    generated_by = Column(String(100), default="Civic Intelligence Engine")
    date_range = Column(String(100), default="All Time")
    department = Column(String(100), default="All Departments")
    locality = Column(String(100), default="All Localities")
    category = Column(String(100), default="All Categories")
    total_complaints = Column(Integer, default=0)
    file_path = Column(String(255), nullable=False)
    download_url = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
