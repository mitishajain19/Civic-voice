from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from app.core.database import Base

class IssueAlert(Base):
    __tablename__ = "issue_alerts"

    id = Column(Integer, primary_key=True, index=True)
    issue_name = Column(String(255), nullable=False)
    category = Column(String(100), nullable=False, index=True)
    locality = Column(String(100), nullable=False, index=True)
    previous_period_count = Column(Integer, default=0)
    current_period_count = Column(Integer, default=0)
    percentage_change = Column(Float, default=0.0)
    z_score = Column(Float, default=0.0)
    severity = Column(String(50), default="Emerging") # 'Critical Spike', 'Emerging', 'Watchlist'
    ai_observation = Column(Text, nullable=False)
    supporting_evidence_json = Column(Text, default="[]") # Sample complaint summaries/IDs
    detected_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
