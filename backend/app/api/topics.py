from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.complaint import Complaint
from app.nlp.topic_modeling import extract_topics

router = APIRouter(prefix="/api/topics", tags=["Topic Modeling"])

@router.get("")
def get_topics(db: Session = Depends(get_db)):
    complaints = db.query(Complaint).limit(1000).all()
    comp_dicts = [
        {"id": c.id, "complaint_text": c.complaint_text, "category": c.category}
        for c in complaints
    ]
    topics = extract_topics(comp_dicts, num_topics=8)
    return {"topics": topics, "total_topics": len(topics)}

@router.post("/run")
def run_topics_now(db: Session = Depends(get_db)):
    complaints = db.query(Complaint).limit(1500).all()
    comp_dicts = [
        {"id": c.id, "complaint_text": c.complaint_text, "category": c.category}
        for c in complaints
    ]
    topics = extract_topics(comp_dicts, num_topics=10)
    return {"status": "success", "topics": topics}
