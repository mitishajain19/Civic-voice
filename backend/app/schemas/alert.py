from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime

class IssueAlertResponse(BaseModel):
    id: int
    issue_name: str
    category: str
    locality: str
    previous_period_count: int
    current_period_count: int
    percentage_change: float
    z_score: float
    severity: str
    ai_observation: str
    supporting_evidence: List[Dict[str, Any]] = []
    detected_at: datetime

    class Config:
        from_attributes = True

class AlertAnalyzeRequest(BaseModel):
    threshold_std_dev: Optional[float] = 2.0
