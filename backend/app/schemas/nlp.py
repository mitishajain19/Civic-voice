from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class NLPAnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=2, description="Text to analyze in Hindi, English, or Hinglish")

class ExtractedEntities(BaseModel):
    locations: List[str] = []
    durations: List[str] = []
    services: List[str] = []
    infrastructure: List[str] = []
    organizations: List[str] = []

class NLPAnalyzeResponse(BaseModel):
    original_text: str
    cleaned_text: str
    language: str
    language_confidence: float
    category: str
    category_confidence: float
    category_probabilities: Dict[str, float] = {}
    department: str
    sentiment: str
    sentiment_score: float # -1.0 to 1.0
    urgency: str # Critical, High, Medium, Low
    urgency_score: float # 0.0 to 1.0
    urgency_reason: str
    entities: ExtractedEntities
    embedding_dimension: int = 384
    similar_stored_complaints: List[Dict[str, Any]] = []

class NLPSimilarityRequest(BaseModel):
    text: str
    top_k: Optional[int] = 5
    category_filter: Optional[str] = None

class SimilarComplaintMatch(BaseModel):
    id: str
    complaint_text: str
    similarity_score: float # 0.0 to 1.0
    category: str
    language: str
    locality: str
    urgency: str
    status: str

class NLPSimilarityResponse(BaseModel):
    query_text: str
    matches: List[SimilarComplaintMatch]
