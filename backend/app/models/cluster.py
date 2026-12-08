from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from app.core.database import Base

class Cluster(Base):
    __tablename__ = "clusters"

    id = Column(Integer, primary_key=True, index=True)
    cluster_code = Column(String(50), unique=True, index=True) # e.g. CL-001
    title = Column(String(255), nullable=False) # e.g. "Water Supply Disruption & Low Pressure"
    category = Column(String(100), nullable=False, index=True)
    department_name = Column(String(100), default="Public Health Engineering")
    total_complaints = Column(Integer, default=0)
    representative_text = Column(Text, nullable=True)
    keywords_json = Column(Text, default="[]")
    languages_json = Column(Text, default="[]")
    localities_json = Column(Text, default="[]")
    avg_similarity = Column(Float, default=0.85)
    status = Column(String(50), default="Active") # Active, Under Action, Resolved
    first_observed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    last_observed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
