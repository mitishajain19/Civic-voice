import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.complaint import Complaint
from app.schemas.nlp import (
    NLPAnalyzeRequest, NLPAnalyzeResponse, NLPSimilarityRequest, NLPSimilarityResponse, SimilarComplaintMatch
)
from app.nlp.pipeline import process_complaint_nlp
from app.nlp.classification import classifier
from app.nlp.embeddings import embedder
from app.nlp.similarity import search_top_similar

router = APIRouter(prefix="/api/nlp", tags=["NLP Engine"])

@router.post("/analyze", response_model=NLPAnalyzeResponse)
def analyze_text(request: NLPAnalyzeRequest, db: Session = Depends(get_db)):
    """
    Executes actual turn-by-turn NLP pipeline over arbitrary input complaint in Hindi, English, or Hinglish:
    - Language identification
    - Category classification + probabilities
    - Sentiment analysis
    - Named entity recognition (locations, durations, services, infrastructure)
    - 384-dimensional dense semantic embedding
    - Urgency prediction + rationale
    - Real-time semantic similarity retrieval against stored complaints
    """
    # Grab candidate complaints from DB
    candidates = []
    stored = db.query(Complaint).limit(300).all()
    for c in stored:
        if c.embedding_json:
            try:
                candidates.append({
                    "id": c.id,
                    "complaint_text": c.complaint_text,
                    "category": c.category,
                    "language": c.language,
                    "locality": c.locality,
                    "urgency": c.urgency,
                    "status": c.status,
                    "embedding": json.loads(c.embedding_json)
                })
            except Exception:
                pass

    res = process_complaint_nlp(request.text, stored_complaints=candidates)
    return res

@router.post("/classify")
def classify_text(request: NLPAnalyzeRequest):
    cat, conf, probs, dept = classifier.classify(request.text)
    return {
        "text": request.text,
        "category": cat,
        "confidence": conf,
        "probabilities": probs,
        "assigned_department": dept
    }

@router.post("/similarity", response_model=NLPSimilarityResponse)
def calculate_similarity(request: NLPSimilarityRequest, db: Session = Depends(get_db)):
    """
    Computes semantic similarity against database complaints for demonstration.
    """
    query_emb = embedder.get_embedding(request.text)
    
    query = db.query(Complaint)
    if request.category_filter and request.category_filter != "All":
        query = query.filter(Complaint.category == request.category_filter)
        
    candidates = []
    for c in query.limit(500).all():
        if c.embedding_json:
            try:
                candidates.append({
                    "id": c.id,
                    "complaint_text": c.complaint_text,
                    "category": c.category,
                    "language": c.language,
                    "locality": c.locality,
                    "urgency": c.urgency,
                    "status": c.status,
                    "embedding": json.loads(c.embedding_json)
                })
            except Exception:
                pass

    matches = search_top_similar(query_emb, candidates, top_k=request.top_k or 5, min_threshold=0.45)
    
    match_objs = [
        SimilarComplaintMatch(
            id=m["id"],
            complaint_text=m["complaint_text"],
            similarity_score=m["similarity_score"],
            category=m["category"],
            language=m["language"],
            locality=m["locality"],
            urgency=m["urgency"],
            status=m["status"]
        )
        for m in matches
    ]

    return NLPSimilarityResponse(query_text=request.text, matches=match_objs)
