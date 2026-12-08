from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.complaint import Complaint
from app.models.cluster import Cluster
from app.models.alert import IssueAlert
from app.services.seed_service import seed_database

router = APIRouter(prefix="/api/demo", tags=["Demo Management"])

@router.post("/seed")
def seed_demo_data(count: int = 1200, db: Session = Depends(get_db)):
    """
    Clears previous synthetic records and re-seeds ~1200 reproducible civic complaints
    with multi-lingual clusters and CivicPulse velocity spikes.
    """
    res = seed_database(db, target_count=count)
    return res

@router.get("/status")
def get_seed_status(db: Session = Depends(get_db)):
    total = db.query(Complaint).count()
    clusters = db.query(Cluster).count()
    alerts = db.query(IssueAlert).count()
    return {
        "is_seeded": total > 0,
        "total_complaints": total,
        "total_clusters": clusters,
        "total_alerts": alerts,
        "demo_city": "Indore, Madhya Pradesh"
    }
