import re
from typing import Tuple

CRITICAL_SAFETY_TERMS = [
    # English
    "fire", "spark", "sparking", "open manhole", "live wire", "hanging wire",
    "electric shock", "accident", "fatal", "sinkhole", "toxic", "contaminated water",
    "hospital", "ambulance blocked", "danger to life", "urgent hazard", "cylinder",
    # Hinglish
    "aag", "current", "shola", "dhakkan gayab", "khula manhole", "khatra", "jaan ka khatra",
    "tashaddud", "current lag sakta hai", "bachha gir gaya", "accident ho gaya",
    # Hindi
    "आग", "करंट", "खुला मैनहोल", "तार टूट", "हादसा", "दुर्घटना", "जान का खतरा"
]

HIGH_URGENCY_TERMS = [
    # English
    "no water", "water stopped", "power cut", "blackout", "sewage overflow",
    "overflowing inside house", "severe pothole", "medical", "foul smell",
    # Hinglish
    "paani nahi aa raha", "bijli gul", "gutter ka pani ghar mein", "paani band",
    "bahut bada gaddha", "dengue fail raha hai", "bimar",
    # Hindi
    "पानी नहीं आ रहा", "बिजली बंद", "सीवर का पानी", "डेंगू", "गंभीर समस्या"
]

DURATION_LONG_PATTERNS = [
    r'\b(?:3|4|5|6|7|8|9|10|\d{2,})\s*(?:days?|din|hafte|weeks?)\b',
    r'\bpichle\s+(?:3|4|5|\d+)\s*din\b',
    r'\bek\s+hafte\s+se\b',
    r'\bseveral\s+days\b',
    r'\bmore\s+than\s+a\s+week\b'
]

def predict_urgency(text: str, category: str = "Other") -> Tuple[str, float, str]:
    """
    Predicts urgency level (Critical, High, Medium, Low), a continuous score (0.0 - 1.0),
    and an explainable reason.
    """
    if not text or not text.strip():
        return ("Low", 0.2, "Standard inquiry with no urgent hazard indicators.")

    text_lower = text.lower()
    
    # 1. Check Critical Safety Risks
    critical_matches = [term for term in CRITICAL_SAFETY_TERMS if term in text_lower]
    if critical_matches:
        score = 0.95
        reason = f"Immediate public safety hazard detected: mentions '{critical_matches[0]}' posing physical danger."
        return ("Critical", score, reason)

    # 2. Check High Urgency Essential Service Disruption & Extended Durations
    high_matches = [term for term in HIGH_URGENCY_TERMS if term in text_lower]
    has_long_duration = any(re.search(pat, text_lower) for pat in DURATION_LONG_PATTERNS)

    if category in ["Water Supply", "Drainage", "Electricity"] and has_long_duration:
        score = 0.88
        reason = f"Prolonged essential service outage exceeding multi-day threshold in {category}."
        return ("High", score, reason)

    if high_matches:
        score = 0.80
        reason = f"High priority civic disruption identified: '{high_matches[0]}' affecting residential livelihood."
        return ("High", score, reason)

    # 3. Check Medium Urgency Indicators
    if category in ["Roads", "Sanitation", "Streetlights", "Water Supply"]:
        score = 0.55
        reason = f"Standard infrastructure maintenance backlog reported in {category}."
        return ("Medium", score, reason)

    # 4. Low Urgency Default
    return ("Low", 0.30, "Routine civic issue or general non-hazardous query.")
