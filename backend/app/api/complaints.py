import json
import random
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.complaint import Complaint
from app.models.cluster import Cluster
from app.schemas.complaint import ComplaintCreate, ComplaintResponse, ComplaintSubmissionResult, ComplaintStatusUpdate
from app.nlp.pipeline import process_complaint_nlp
from app.services.geo_service import reverse_geocode
from app.nlp.similarity import search_top_similar

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])

@router.post("", response_model=ComplaintSubmissionResult)
def submit_complaint(complaint_in: ComplaintCreate, db: Session = Depends(get_db)):
    """
    Submits a new citizen grievance:
    1. Geocodes/Verifies exact coordinates and formatted address
    2. Runs end-to-end NLP analysis (Language, Category, Sentiment, Urgency, Entities, Embeddings)
    3. Persists record to database
    4. Evaluates similarity against stored complaints and associates with issue cluster
    """
    # 1. Reverse Geocoding
    address = complaint_in.formatted_address
    locality = complaint_in.locality or "Indore Central"
    place_id = complaint_in.place_id

    if not address or len(address.strip()) < 5:
        address, locality, place_id = reverse_geocode(complaint_in.latitude, complaint_in.longitude)

    # 2. Query stored candidate complaints for similarity check
    candidates = []
    # Grab recent complaints to check similarity
    recent = db.query(Complaint).order_by(Complaint.created_at.desc()).limit(200).all()
    for c in recent:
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

    # 3. NLP Analysis Pipeline
    nlp_res = process_complaint_nlp(complaint_in.complaint_text, stored_complaints=candidates)

    # 4. Generate unique Complaint ID
    comp_serial = random.randint(100000, 999999)
    comp_id = f"CV-{comp_serial}"
    while db.query(Complaint).filter(Complaint.id == comp_id).first():
        comp_serial = random.randint(100000, 999999)
        comp_id = f"CV-{comp_serial}"

    # 5. Check matching cluster
    cluster_id = None
    cluster_title = None
    top_matches = nlp_res.get("similar_stored_complaints", [])
    if top_matches and top_matches[0].get("similarity_score", 0) >= 0.72:
        top_c = db.query(Complaint).filter(Complaint.id == top_matches[0]["id"]).first()
        if top_c and top_c.cluster_id:
            cluster_id = top_c.cluster_id
            cluster_obj = db.query(Cluster).filter(Cluster.id == cluster_id).first()
            if cluster_obj:
                cluster_title = cluster_obj.title
                cluster_obj.total_complaints += 1

    # 6. Save in DB
    now = datetime.now(timezone.utc)
    new_complaint = Complaint(
        id=comp_id,
        complaint_text=complaint_in.complaint_text,
        language=nlp_res["language"],
        category=nlp_res["category"],
        department_name=nlp_res["department"],
        sentiment=nlp_res["sentiment"],
        sentiment_score=nlp_res["sentiment_score"],
        urgency=nlp_res["urgency"],
        urgency_score=nlp_res["urgency_score"],
        urgency_reason=nlp_res["urgency_reason"],
        entities_json=json.dumps(nlp_res["entities"]),
        embedding_json=json.dumps(nlp_res["embedding"]),
        latitude=complaint_in.latitude,
        longitude=complaint_in.longitude,
        formatted_address=address,
        place_id=place_id,
        locality=locality,
        cluster_id=cluster_id,
        status="Submitted",
        citizen_name=complaint_in.citizen_name,
        citizen_phone=complaint_in.citizen_phone,
        image_url=complaint_in.image_url,
        is_demo=False,
        created_at=now,
        updated_at=now
    )
    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)

    # Convert to response
    comp_resp = ComplaintResponse(
        id=new_complaint.id,
        complaint_text=new_complaint.complaint_text,
        language=new_complaint.language,
        category=new_complaint.category,
        department_name=new_complaint.department_name,
        sentiment=new_complaint.sentiment,
        sentiment_score=new_complaint.sentiment_score,
        urgency=new_complaint.urgency,
        urgency_score=new_complaint.urgency_score,
        urgency_reason=new_complaint.urgency_reason,
        entities=json.loads(new_complaint.entities_json) if new_complaint.entities_json else {},
        latitude=new_complaint.latitude,
        longitude=new_complaint.longitude,
        formatted_address=new_complaint.formatted_address,
        place_id=new_complaint.place_id,
        locality=new_complaint.locality,
        cluster_id=new_complaint.cluster_id,
        status=new_complaint.status,
        citizen_name=new_complaint.citizen_name,
        citizen_phone=new_complaint.citizen_phone,
        image_url=new_complaint.image_url,
        is_demo=new_complaint.is_demo,
        created_at=new_complaint.created_at,
        updated_at=new_complaint.updated_at,
        similar_complaints_count=len(top_matches)
    )

    return {
        "message": "Complaint submitted and analyzed successfully.",
        "complaint": comp_resp,
        "similar_complaints_count": len(top_matches),
        "cluster_title": cluster_title
    }

@router.get("", response_model=List[ComplaintResponse])
def get_complaints(
    category: Optional[str] = None,
    urgency: Optional[str] = None,
    status: Optional[str] = None,
    locality: Optional[str] = None,
    language: Optional[str] = None,
    cluster_id: Optional[int] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=500),
    db: Session = Depends(get_db)
):
    query = db.query(Complaint)
    if category and not category.startswith("All"):
        query = query.filter(Complaint.category == category)
    if urgency and not urgency.startswith("All"):
        query = query.filter(Complaint.urgency == urgency)
    if status and not status.startswith("All"):
        query = query.filter(Complaint.status == status)
    if locality and not locality.startswith("All"):
        query = query.filter(Complaint.locality == locality)
    if language and not language.startswith("All"):
        query = query.filter(Complaint.language == language)
    if cluster_id is not None:
        query = query.filter(Complaint.cluster_id == cluster_id)
    if search:
        query = query.filter(Complaint.complaint_text.ilike(f"%{search}%"))

    results = query.order_by(Complaint.created_at.desc()).offset(skip).limit(limit).all()

    items = []
    for c in results:
        items.append(ComplaintResponse(
            id=c.id,
            complaint_text=c.complaint_text,
            language=c.language,
            category=c.category,
            department_name=c.department_name,
            sentiment=c.sentiment,
            sentiment_score=c.sentiment_score,
            urgency=c.urgency,
            urgency_score=c.urgency_score,
            urgency_reason=c.urgency_reason,
            entities=json.loads(c.entities_json) if c.entities_json else {},
            latitude=c.latitude,
            longitude=c.longitude,
            formatted_address=c.formatted_address,
            place_id=c.place_id,
            locality=c.locality,
            cluster_id=c.cluster_id,
            status=c.status,
            citizen_name=c.citizen_name,
            citizen_phone=c.citizen_phone,
            image_url=c.image_url,
            is_demo=c.is_demo,
            created_at=c.created_at,
            updated_at=c.updated_at
        ))
    return items

@router.get("/{complaint_id}", response_model=ComplaintResponse)
def get_complaint_by_id(complaint_id: str, db: Session = Depends(get_db)):
    c = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    return ComplaintResponse(
        id=c.id,
        complaint_text=c.complaint_text,
        language=c.language,
        category=c.category,
        department_name=c.department_name,
        sentiment=c.sentiment,
        sentiment_score=c.sentiment_score,
        urgency=c.urgency,
        urgency_score=c.urgency_score,
        urgency_reason=c.urgency_reason,
        entities=json.loads(c.entities_json) if c.entities_json else {},
        latitude=c.latitude,
        longitude=c.longitude,
        formatted_address=c.formatted_address,
        place_id=c.place_id,
        locality=c.locality,
        cluster_id=c.cluster_id,
        status=c.status,
        citizen_name=c.citizen_name,
        citizen_phone=c.citizen_phone,
        image_url=c.image_url,
        is_demo=c.is_demo,
        created_at=c.created_at,
        updated_at=c.updated_at
    )

@router.patch("/{complaint_id}/status")
def update_complaint_status(complaint_id: str, status_in: ComplaintStatusUpdate, db: Session = Depends(get_db)):
    c = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    c.status = status_in.status
    c.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"message": "Status updated successfully", "complaint_id": c.id, "status": c.status}
