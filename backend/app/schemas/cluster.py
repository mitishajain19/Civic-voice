from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime

class ClusterResponse(BaseModel):
    id: int
    cluster_code: str
    title: str
    category: str
    department_name: str
    total_complaints: int
    representative_text: Optional[str] = None
    keywords: List[str] = []
    languages: List[str] = []
    localities: List[str] = []
    avg_similarity: float
    status: str
    first_observed_at: datetime
    last_observed_at: datetime

    class Config:
        from_attributes = True

class ClusterDetailResponse(ClusterResponse):
    complaints: List[Dict[str, Any]] = []

class ClusterRunRequest(BaseModel):
    min_cluster_size: Optional[int] = 3
    similarity_threshold: Optional[float] = 0.65
