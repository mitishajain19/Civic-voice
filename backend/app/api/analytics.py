from typing import Optional, List
from collections import defaultdict
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.complaint import Complaint
from app.models.cluster import Cluster
from app.schemas.analytics import (
    AnalyticsOverviewResponse, OverviewStats, CategoryStat, SentimentStat,
    UrgencyStat, LanguageStat, TrendStat, LocalityStat
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

CATEGORY_COLORS = {
    "Water Supply": "#38BDF8",     # Cyan / Sky
    "Roads": "#10B981",            # Emerald
    "Sanitation": "#F97316",       # Orange
    "Electricity": "#FACC15",      # Yellow
    "Drainage": "#A855F7",         # Purple
    "Streetlights": "#F59E0B",     # Amber
    "Transportation": "#06B6D4",   # Teal
    "Public Safety": "#EF4444",    # Red
    "Public Health": "#EC4899",    # Pink
    "Other": "#94A3B8"             # Slate
}

@router.get("/overview", response_model=AnalyticsOverviewResponse)
def get_analytics_overview(
    category: Optional[str] = None,
    locality: Optional[str] = None,
    urgency: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Complaint)
    if category and not category.startswith("All"):
        query = query.filter(Complaint.category == category)
    if locality and not locality.startswith("All"):
        query = query.filter(Complaint.locality == locality)
    if urgency and not urgency.startswith("All"):
        query = query.filter(Complaint.urgency == urgency)
    if status and not status.startswith("All"):
        query = query.filter(Complaint.status == status)

    complaints = query.all()
    total_count = len(complaints)

    if total_count == 0:
        return AnalyticsOverviewResponse(
            overview=OverviewStats(
                total_complaints=0,
                active_complaints=0,
                critical_issues=0,
                resolved_complaints=0,
                recurring_issues=0,
                total_localities=0,
                avg_resolution_days=2.4
            ),
            category_distribution=[],
            sentiment_distribution=[],
            urgency_distribution=[],
            language_distribution=[],
            trends=[],
            locality_stats=[]
        )

    # 1. Overview counts
    active_count = sum(1 for c in complaints if c.status in ["Submitted", "In Progress", "Investigating"])
    resolved_count = sum(1 for c in complaints if c.status == "Resolved")
    critical_count = sum(1 for c in complaints if c.urgency == "Critical")
    recurring_count = sum(1 for c in complaints if c.cluster_id is not None)
    unique_localities = len(set(c.locality for c in complaints if c.locality))

    overview = OverviewStats(
        total_complaints=total_count,
        active_complaints=active_count,
        critical_issues=critical_count,
        resolved_complaints=resolved_count,
        recurring_issues=recurring_count,
        total_localities=max(1, unique_localities),
        avg_resolution_days=2.4
    )

    # 2. Category distribution
    cat_counts = defaultdict(int)
    cat_crit = defaultdict(int)
    for c in complaints:
        cat_counts[c.category] += 1
        if c.urgency == "Critical":
            cat_crit[c.category] += 1

    cat_stats = []
    for cat, cnt in sorted(cat_counts.items(), key=lambda x: x[1], reverse=True):
        cat_stats.append(CategoryStat(
            category=cat,
            count=cnt,
            percentage=round((cnt / total_count) * 100, 1),
            critical_count=cat_crit.get(cat, 0),
            color=CATEGORY_COLORS.get(cat, "#94A3B8")
        ))

    # 3. Sentiment distribution
    sent_counts = defaultdict(int)
    for c in complaints:
        sent_counts[c.sentiment] += 1
    sent_stats = [
        SentimentStat(
            sentiment=s,
            count=cnt,
            percentage=round((cnt / total_count) * 100, 1)
        )
        for s, cnt in sorted(sent_counts.items(), key=lambda x: x[1], reverse=True)
    ]

    # 4. Urgency distribution
    urg_counts = defaultdict(int)
    for c in complaints:
        urg_counts[c.urgency] += 1
    urg_order = ["Critical", "High", "Medium", "Low"]
    urg_stats = [
        UrgencyStat(
            urgency=u,
            count=urg_counts.get(u, 0),
            percentage=round((urg_counts.get(u, 0) / total_count) * 100, 1)
        )
        for u in urg_order if urg_counts.get(u, 0) > 0
    ]

    # 5. Language distribution
    lang_counts = defaultdict(int)
    for c in complaints:
        lang_counts[c.language] += 1
    lang_stats = [
        LanguageStat(
            language=l,
            count=cnt,
            percentage=round((cnt / total_count) * 100, 1)
        )
        for l, cnt in sorted(lang_counts.items(), key=lambda x: x[1], reverse=True)
    ]

    # 6. Trends over time (grouped by day)
    date_buckets = defaultdict(lambda: {"total": 0, "critical": 0, "resolved": 0})
    for c in complaints:
        if c.created_at:
            d_str = c.created_at.strftime("%b %d")
            date_buckets[d_str]["total"] += 1
            if c.urgency == "Critical":
                date_buckets[d_str]["critical"] += 1
            if c.status == "Resolved":
                date_buckets[d_str]["resolved"] += 1

    # Keep last 14 distinct dates
    trend_stats = []
    for d_str, counts in list(date_buckets.items())[-14:]:
        trend_stats.append(TrendStat(
            date=d_str,
            total=counts["total"],
            critical=counts["critical"],
            resolved=counts["resolved"]
        ))

    # 7. Locality stats
    loc_groups = defaultdict(list)
    for c in complaints:
        loc_groups[c.locality].append(c)

    locality_stats = []
    for loc, items in sorted(loc_groups.items(), key=lambda x: len(x[1]), reverse=True)[:10]:
        # Top category in this locality
        item_cats = defaultdict(int)
        for it in items:
            item_cats[it.category] += 1
        top_c = max(item_cats, key=item_cats.get)
        # Urgency level
        has_crit = any(it.urgency == "Critical" for it in items)
        urg_lvl = "Critical" if has_crit else "Moderate"
        # Average lat/lng
        avg_lat = sum(it.latitude for it in items) / len(items)
        avg_lng = sum(it.longitude for it in items) / len(items)

        locality_stats.append(LocalityStat(
            locality=loc,
            count=len(items),
            top_category=top_c,
            urgency_level=urg_lvl,
            latitude=round(avg_lat, 6),
            longitude=round(avg_lng, 6)
        ))

    return AnalyticsOverviewResponse(
        overview=overview,
        category_distribution=cat_stats,
        sentiment_distribution=sent_stats,
        urgency_distribution=urg_stats,
        language_distribution=lang_stats,
        trends=trend_stats,
        locality_stats=locality_stats
    )
