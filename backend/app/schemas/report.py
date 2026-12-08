from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ReportGenerateRequest(BaseModel):
    title: Optional[str] = "Civic Grievance Intelligence Report"
    category: Optional[str] = "All Categories"
    department: Optional[str] = "All Departments"
    locality: Optional[str] = "All Localities"
    urgency: Optional[str] = "All Urgencies"
    date_range: Optional[str] = "Last 30 Days"

class ReportResponse(BaseModel):
    id: str
    title: str
    generated_by: str
    date_range: str
    department: str
    locality: str
    category: str
    total_complaints: int
    download_url: str
    created_at: datetime

    class Config:
        from_attributes = True
