from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class OverviewStats(BaseModel):
    total_complaints: int
    active_complaints: int
    critical_issues: int
    resolved_complaints: int
    recurring_issues: int
    total_localities: int
    avg_resolution_days: float

class CategoryStat(BaseModel):
    category: str
    count: int
    percentage: float
    critical_count: int
    color: str

class SentimentStat(BaseModel):
    sentiment: str
    count: int
    percentage: float

class UrgencyStat(BaseModel):
    urgency: str
    count: int
    percentage: float

class LanguageStat(BaseModel):
    language: str
    count: int
    percentage: float

class TrendStat(BaseModel):
    date: str
    total: int
    critical: int
    resolved: int

class LocalityStat(BaseModel):
    locality: str
    count: int
    top_category: str
    urgency_level: str
    latitude: float
    longitude: float

class AnalyticsOverviewResponse(BaseModel):
    overview: OverviewStats
    category_distribution: List[CategoryStat]
    sentiment_distribution: List[SentimentStat]
    urgency_distribution: List[UrgencyStat]
    language_distribution: List[LanguageStat]
    trends: List[TrendStat]
    locality_stats: List[LocalityStat]
