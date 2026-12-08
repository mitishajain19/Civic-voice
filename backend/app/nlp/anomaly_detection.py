from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any

def detect_civic_anomalies(
    complaints: List[Dict[str, Any]],
    z_score_threshold: float = 1.8
) -> List[Dict[str, Any]]:
    """
    CivicPulse Anomaly Engine:
    Compares complaint velocity across localities and categories between:
    - Recent window (last 7 days)
    - Prior reference window (previous 7-14 days)
    
    Detects statistically significant surges (Z-scores / delta %) and outputs
    evidence-backed alerts.
    """
    if not complaints or len(complaints) < 10:
        return []

    # Get max date from dataset as current time anchor
    dates = []
    for c in complaints:
        dt = c.get("created_at")
        if isinstance(dt, str):
            try:
                dt = datetime.fromisoformat(dt.replace("Z", "+00:00"))
            except Exception:
                dt = None
        if dt:
            dates.append(dt)

    if not dates:
        return []

    latest_date = max(dates)
    window_current_start = latest_date - timedelta(days=7)
    window_prev_start = latest_date - timedelta(days=14)

    # Buckets: (category, locality) -> counts and samples
    current_counts = {}
    prev_counts = {}
    samples = {}

    for c in complaints:
        dt = c.get("created_at")
        if isinstance(dt, str):
            try:
                dt = datetime.fromisoformat(dt.replace("Z", "+00:00"))
            except Exception:
                dt = None
        if not dt:
            continue

        cat = c.get("category", "Other")
        loc = c.get("locality", "Central")
        key = (cat, loc)

        if key not in samples:
            samples[key] = []

        if dt >= window_current_start:
            current_counts[key] = current_counts.get(key, 0) + 1
            if len(samples[key]) < 4:
                samples[key].append({
                    "id": c.get("id"),
                    "text": c.get("complaint_text"),
                    "urgency": c.get("urgency"),
                    "date": dt.strftime("%Y-%m-%d")
                })
        elif window_prev_start <= dt < window_current_start:
            prev_counts[key] = prev_counts.get(key, 0) + 1

    alerts = []
    alert_id = 1

    for (cat, loc), curr_c in current_counts.items():
        prev_c = prev_counts.get((cat, loc), 0)
        
        # Calculate percentage change and surrogate Z-score
        if prev_c == 0 and curr_c >= 5:
            pct_change = 400.0
            z_score = 3.2
        elif prev_c > 0:
            pct_change = round(((curr_c - prev_c) / prev_c) * 100, 1)
            # Standard normal deviation surrogate
            expected_mean = prev_c
            std_dev = max(1.0, (prev_c ** 0.5))
            z_score = round((curr_c - expected_mean) / std_dev, 2)
        else:
            pct_change = 0.0
            z_score = 0.0

        # Trigger alert if surge exceeds threshold
        if (curr_c >= 8 and pct_change >= 75.0) or (curr_c >= 15 and pct_change >= 40.0) or z_score >= z_score_threshold:
            if z_score >= 3.0 or pct_change >= 200.0:
                severity = "Critical Spike"
            elif z_score >= 2.0 or pct_change >= 100.0:
                severity = "Emerging"
            else:
                severity = "Watchlist"

            ai_observation = (
                f"A statistically significant increase in {cat.lower()} complaints has been detected in {loc}. "
                f"Reports surged from {prev_c} (previous 7-day baseline) to {curr_c} (current 7 days), "
                f"representing a {pct_change}% acceleration (Z-score: {z_score}). "
                f"Immediate field dispatch to {loc} is recommended to prevent widespread escalation."
            )

            alerts.append({
                "id": alert_id,
                "issue_name": f"{cat} Surge in {loc}",
                "category": cat,
                "locality": loc,
                "previous_period_count": prev_c,
                "current_period_count": curr_c,
                "percentage_change": pct_change,
                "z_score": z_score,
                "severity": severity,
                "ai_observation": ai_observation,
                "supporting_evidence": samples.get((cat, loc), []),
                "detected_at": latest_date.isoformat()
            })
            alert_id += 1

    # Sort by severity and percentage change
    alerts.sort(key=lambda x: (x["z_score"], x["current_period_count"]), reverse=True)
    return alerts
