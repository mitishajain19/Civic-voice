import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.models.user import User
from app.models.complaint import Complaint
from app.models.cluster import Cluster
from app.models.alert import IssueAlert
from app.models.report import Report
from app.api.auth import router as auth_router
from app.api.complaints import router as complaints_router
from app.api.nlp import router as nlp_router
from app.api.clusters import router as clusters_router
from app.api.topics import router as topics_router
from app.api.analytics import router as analytics_router
from app.api.geo import router as geo_router
from app.api.civicpulse import router as civicpulse_router
from app.api.reports import router as reports_router
from app.api.demo import router as demo_router
from app.services.seed_service import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Create DB tables
    Base.metadata.create_all(bind=engine)
    print("Database tables verified and initialized.")
    
    # 2. Check if complaints exist; if not, seed initial 1200 complaints
    db = SessionLocal()
    try:
        count = db.query(Complaint).count()
        if count == 0:
            print("Database is empty. Seeding initial CivicVoice grievance dataset (1200 records)...")
            seed_database(db, target_count=1200)
            print("Initial dataset seeded successfully!")
        else:
            print(f"Database currently holds {count} complaints.")
    except Exception as e:
        print(f"Error during startup seed check: {e}")
    finally:
        db.close()
    
    yield

app = FastAPI(
    title="CivicVoice API",
    description="AI-Powered Public Grievance Intelligence System Backend",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(complaints_router)
app.include_router(nlp_router)
app.include_router(clusters_router)
app.include_router(topics_router)
app.include_router(analytics_router)
app.include_router(geo_router)
app.include_router(civicpulse_router)
app.include_router(reports_router)
app.include_router(demo_router)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "system": "CivicVoice Public Grievance Intelligence",
        "version": "1.0.0",
        "google_maps_configured": bool(settings.GOOGLE_MAPS_API_KEY)
    }
