from typing import Optional, List, Dict, Any
from collections import defaultdict
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.complaint import Complaint
from app.models.cluster import Cluster

router = APIRouter(prefix="/api/geo", tags=["Geographic Intelligence"])

URGENCY_COLORS = {
    "Critical": "#EF4444", # Red
    "High": "#F97316",     # Orange
    "Medium": "#FBBF24",   # Amber
    "Low": "#10B981"       # Emerald / Green
}

@router.get("/complaints")
def get_geo_complaints(
    category: Optional[str] = None,
    urgency: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(500, ge=1, le=2000),
    db: Session = Depends(get_db)
):
    """
    Returns complaint coordinates and metadata for Google Maps markers.
    """
    query = db.query(Complaint)
    if category and not category.startswith("All"):
        query = query.filter(Complaint.category == category)
    if urgency and not urgency.startswith("All"):
        query = query.filter(Complaint.urgency == urgency)
    if status and not status.startswith("All"):
        query = query.filter(Complaint.status == status)

    complaints = query.order_by(Complaint.created_at.desc()).limit(limit).all()

    markers = []
    for c in complaints:
        markers.append({
            "id": c.id,
            "text": c.complaint_text,
            "category": c.category,
            "department": c.department_name,
            "urgency": c.urgency,
            "urgency_color": URGENCY_COLORS.get(c.urgency, "#38BDF8"),
            "sentiment": c.sentiment,
            "status": c.status,
            "latitude": c.latitude,
            "longitude": c.longitude,
            "formatted_address": c.formatted_address,
            "locality": c.locality,
            "cluster_id": c.cluster_id,
            "created_at": c.created_at.strftime("%Y-%m-%d %H:%M")
        })

    return {
        "total_markers": len(markers),
        "markers": markers
    }

@router.get("/hotspots")
def get_geo_hotspots(db: Session = Depends(get_db)):
    """
    Calculates geographic complaint clusters and density hotspots.
    """
    complaints = db.query(Complaint).all()
    locality_groups = defaultdict(list)
    for c in complaints:
        locality_groups[c.locality].append(c)

    hotspots = []
    for loc, items in sorted(locality_groups.items(), key=lambda x: len(x[1]), reverse=True):
        avg_lat = sum(it.latitude for it in items) / len(items)
        avg_lng = sum(it.longitude for it in items) / len(items)
        
        # Category counts
        cat_counts = defaultdict(int)
        crit_count = 0
        for it in items:
            cat_counts[it.category] += 1
            if it.urgency == "Critical":
                crit_count += 1
        top_category = max(cat_counts, key=cat_counts.get)

        hotspots.append({
            "locality": loc,
            "latitude": round(avg_lat, 6),
            "longitude": round(avg_lng, 6),
            "complaint_count": len(items),
            "critical_count": crit_count,
            "top_category": top_category,
            "density_level": "High Density" if len(items) > 100 else ("Medium Density" if len(items) > 40 else "Normal")
        })

    return {"hotspots": hotspots}

@router.get("/areas/{area_name}")
def get_area_detail(area_name: str, db: Session = Depends(get_db)):
    """
    Provides comprehensive intelligence panel for a specific urban area.
    """
    items = db.query(Complaint).filter(Complaint.locality.ilike(f"%{area_name}%")).all()
    if not items:
        raise HTTPException(status_code=404, detail="Area not found")

    cat_counts = defaultdict(int)
    recurring_count = sum(1 for it in items if it.cluster_id is not None)
    critical_count = sum(1 for it in items if it.urgency == "Critical")
    resolved_count = sum(1 for it in items if it.status == "Resolved")
    
    for it in items:
        cat_counts[it.category] += 1

    top_cat = max(cat_counts, key=cat_counts.get)

    return {
        "locality": area_name,
        "total_complaints": len(items),
        "most_common_issue": top_cat,
        "recurring_issues_count": recurring_count,
        "critical_count": critical_count,
        "resolved_count": resolved_count,
        "category_breakdown": dict(cat_counts),
        "recent_complaints": [
            {
                "id": it.id,
                "text": it.complaint_text,
                "category": it.category,
                "urgency": it.urgency,
                "status": it.status,
                "created_at": it.created_at.strftime("%Y-%m-%d %H:%M")
            }
            for it in items[:6]
        ]
    }
