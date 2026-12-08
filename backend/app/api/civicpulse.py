import json
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.alert import IssueAlert
from app.models.complaint import Complaint
from app.schemas.alert import IssueAlertResponse, AlertAnalyzeRequest
from app.nlp.anomaly_detection import detect_civic_anomalies

router = APIRouter(prefix="/api/alerts", tags=["CivicPulse Intelligence"])

@router.get("", response_model=List[IssueAlertResponse])
def get_alerts(db: Session = Depends(get_db)):
    alerts = db.query(IssueAlert).order_by(IssueAlert.z_score.desc()).all()
    results = []
    for al in alerts:
        results.append(IssueAlertResponse(
            id=al.id,
            issue_name=al.issue_name,
            category=al.category,
            locality=al.locality,
            previous_period_count=al.previous_period_count,
            current_period_count=al.current_period_count,
            percentage_change=al.percentage_change,
            z_score=al.z_score,
            severity=al.severity,
            ai_observation=al.ai_observation,
            supporting_evidence=json.loads(al.supporting_evidence_json) if al.supporting_evidence_json else [],
            detected_at=al.detected_at
        ))
    return results

@router.post("/analyze")
def trigger_alert_analysis(req: AlertAnalyzeRequest = AlertAnalyzeRequest(), db: Session = Depends(get_db)):
    """
    Executes statistical anomaly detection over temporal complaint windows.
    """
    complaints = db.query(Complaint).all()
    comp_dicts = [
        {
            "id": c.id,
            "complaint_text": c.complaint_text,
            "category": c.category,
            "locality": c.locality,
            "urgency": c.urgency,
            "created_at": c.created_at
        }
        for c in complaints
    ]

    new_alerts = detect_civic_anomalies(comp_dicts, z_score_threshold=req.threshold_std_dev or 1.8)

    db.query(IssueAlert).delete()
    for al in new_alerts:
        alert_obj = IssueAlert(
            id=al["id"],
            issue_name=al["issue_name"],
            category=al["category"],
            locality=al["locality"],
            previous_period_count=al["previous_period_count"],
            current_period_count=al["current_period_count"],
            percentage_change=al["percentage_change"],
            z_score=al["z_score"],
            severity=al["severity"],
            ai_observation=al["ai_observation"],
            supporting_evidence_json=json.dumps(al["supporting_evidence"]),
            detected_at=datetime.fromisoformat(al["detected_at"])
        )
        db.add(alert_obj)
    db.commit()

    return {
        "status": "success",
        "anomalies_detected": len(new_alerts),
        "alerts": new_alerts
    }
