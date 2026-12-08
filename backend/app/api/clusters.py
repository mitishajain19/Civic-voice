import json
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.cluster import Cluster
from app.models.complaint import Complaint
from app.schemas.cluster import ClusterResponse, ClusterDetailResponse, ClusterRunRequest
from app.nlp.clustering import run_semantic_clustering

router = APIRouter(prefix="/api/clusters", tags=["Complaint Clustering"])

@router.get("", response_model=List[ClusterResponse])
def get_clusters(db: Session = Depends(get_db)):
    clusters = db.query(Cluster).order_by(Cluster.total_complaints.desc()).all()
    results = []
    for cl in clusters:
        results.append(ClusterResponse(
            id=cl.id,
            cluster_code=cl.cluster_code,
            title=cl.title,
            category=cl.category,
            department_name=cl.department_name,
            total_complaints=cl.total_complaints,
            representative_text=cl.representative_text,
            keywords=json.loads(cl.keywords_json) if cl.keywords_json else [],
            languages=json.loads(cl.languages_json) if cl.languages_json else [],
            localities=json.loads(cl.localities_json) if cl.localities_json else [],
            avg_similarity=cl.avg_similarity,
            status=cl.status,
            first_observed_at=cl.first_observed_at,
            last_observed_at=cl.last_observed_at
        ))
    return results

@router.get("/{cluster_id}", response_model=ClusterDetailResponse)
def get_cluster_details(cluster_id: int, db: Session = Depends(get_db)):
    cl = db.query(Cluster).filter(Cluster.id == cluster_id).first()
    if not cl:
        raise HTTPException(status_code=404, detail="Cluster not found")
    
    # Grab member complaints
    complaints = db.query(Complaint).filter(Complaint.cluster_id == cluster_id).order_by(Complaint.created_at.desc()).all()
    comp_list = [
        {
            "id": c.id,
            "text": c.complaint_text,
            "category": c.category,
            "language": c.language,
            "urgency": c.urgency,
            "locality": c.locality,
            "status": c.status,
            "created_at": c.created_at.strftime("%Y-%m-%d %H:%M")
        }
        for c in complaints
    ]

    return ClusterDetailResponse(
        id=cl.id,
        cluster_code=cl.cluster_code,
        title=cl.title,
        category=cl.category,
        department_name=cl.department_name,
        total_complaints=cl.total_complaints,
        representative_text=cl.representative_text,
        keywords=json.loads(cl.keywords_json) if cl.keywords_json else [],
        languages=json.loads(cl.languages_json) if cl.languages_json else [],
        localities=json.loads(cl.localities_json) if cl.localities_json else [],
        avg_similarity=cl.avg_similarity,
        status=cl.status,
        first_observed_at=cl.first_observed_at,
        last_observed_at=cl.last_observed_at,
        complaints=comp_list
    )

@router.post("/run")
def trigger_clustering(req: ClusterRunRequest = ClusterRunRequest(), db: Session = Depends(get_db)):
    """
    Triggers re-clustering across all complaints in database using HDBSCAN/DBSCAN density clustering.
    """
    complaints = db.query(Complaint).all()
    comp_dicts = [
        {
            "id": c.id,
            "complaint_text": c.complaint_text,
            "category": c.category,
            "language": c.language,
            "urgency": c.urgency,
            "locality": c.locality,
            "department_name": c.department_name,
            "embedding": json.loads(c.embedding_json) if c.embedding_json else None,
            "created_at": c.created_at
        }
        for c in complaints
    ]

    clusters_res, comp_cluster_map = run_semantic_clustering(
        comp_dicts,
        min_samples=req.min_cluster_size or 3,
        eps=0.36
    )

    # Clear old clusters and insert new
    db.query(Cluster).delete()
    now = datetime.now(timezone.utc)
    for cl in clusters_res:
        cluster_obj = Cluster(
            id=cl["id"],
            cluster_code=cl["cluster_code"],
            title=cl["title"],
            category=cl["category"],
            department_name=cl["department_name"],
            total_complaints=cl["total_complaints"],
            representative_text=cl["representative_text"],
            keywords_json=json.dumps(cl["keywords"]),
            languages_json=json.dumps(cl["languages"]),
            localities_json=json.dumps(cl["localities"]),
            avg_similarity=cl["avg_similarity"],
            status=cl["status"],
            first_observed_at=cl["first_observed_at"] or now,
            last_observed_at=cl["last_observed_at"] or now
        )
        db.add(cluster_obj)
    db.commit()

    # Update complaint associations
    for c in complaints:
        if c.id in comp_cluster_map:
            c.cluster_id = comp_cluster_map[c.id]
    db.commit()

    return {
        "status": "success",
        "clusters_formed": len(clusters_res),
        "total_complaints_clustered": sum(cl["total_complaints"] for cl in clusters_res)
    }
