import os
import uuid
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.report import Report
from app.models.complaint import Complaint
from app.models.cluster import Cluster
from app.models.alert import IssueAlert
from app.schemas.report import ReportGenerateRequest, ReportResponse
from app.services.report_service import generate_pdf_report
from app.api.analytics import get_analytics_overview

router = APIRouter(prefix="/api/reports", tags=["Report Generation"])

@router.post("/generate", response_model=ReportResponse)
def create_report(req: ReportGenerateRequest, db: Session = Depends(get_db)):
    """
    Generates a full comprehensive PDF report grounded in active database records.
    """
    # 1. Fetch live metrics
    analytics_resp = get_analytics_overview(
        category=req.category,
        locality=req.locality,
        urgency=req.urgency,
        db=db
    )
    stats_dict = analytics_resp.dict()

    # 2. Fetch clusters
    clusters = db.query(Cluster).order_by(Cluster.total_complaints.desc()).limit(10).all()
    clusters_data = [
        {
            "cluster_code": cl.cluster_code,
            "title": cl.title,
            "category": cl.category,
            "total_complaints": cl.total_complaints,
            "languages": cl.languages_json,
            "avg_similarity": cl.avg_similarity
        }
        for cl in clusters
    ]

    # 3. Fetch alerts
    alerts = db.query(IssueAlert).order_by(IssueAlert.z_score.desc()).limit(5).all()
    alerts_data = [
        {
            "issue_name": al.issue_name,
            "category": al.category,
            "previous_period_count": al.previous_period_count,
            "current_period_count": al.current_period_count,
            "percentage_change": al.percentage_change,
            "severity": al.severity
        }
        for al in alerts
    ]

    report_id = f"REP-{uuid.uuid4().hex[:8].upper()}"
    filter_info = {
        "date_range": req.date_range or "Last 30 Days",
        "category": req.category or "All",
        "locality": req.locality or "All",
        "department": req.department or "All"
    }

    # 4. Generate PDF using ReportLab
    pdf_path = generate_pdf_report(
        report_id=report_id,
        title=req.title or "Civic Grievance Intelligence Report",
        stats=stats_dict,
        clusters=clusters_data,
        alerts=alerts_data,
        filter_info=filter_info
    )

    now = datetime.now(timezone.utc)
    download_url = f"/api/reports/{report_id}/download"

    report_record = Report(
        id=report_id,
        title=req.title or "Civic Grievance Intelligence Report",
        generated_by="CivicVoice Autonomous Analytics Engine",
        date_range=req.date_range or "Last 30 Days",
        department=req.department or "All Departments",
        locality=req.locality or "All Localities",
        category=req.category or "All Categories",
        total_complaints=stats_dict["overview"]["total_complaints"],
        file_path=pdf_path,
        download_url=download_url,
        created_at=now
    )
    db.add(report_record)
    db.commit()
    db.refresh(report_record)

    return report_record

@router.get("", response_model=List[ReportResponse])
def list_reports(db: Session = Depends(get_db)):
    return db.query(Report).order_by(Report.created_at.desc()).all()

@router.get("/{report_id}/download")
def download_report(report_id: str, db: Session = Depends(get_db)):
    rep = db.query(Report).filter(Report.id == report_id).first()
    if not rep or not os.path.exists(rep.file_path):
        raise HTTPException(status_code=404, detail="Report file not found")
    
    return FileResponse(
        path=rep.file_path,
        filename=os.path.basename(rep.file_path),
        media_type="application/pdf"
    )
