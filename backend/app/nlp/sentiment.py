import re
from typing import Tuple

NEGATIVE_MARKERS = {
    # English
    "bad", "terrible", "worst", "broken", "dirty", "horrible", "damaged",
    "overflowing", "stinking", "foul", "smell", "sparking", "fire", "danger",
    "accident", "pathetic", "delay", "failure", "hopeless", "unacceptable",
    "suffering", "harassment", "problem", "disaster", "crisis", "pain",
    # Hinglish
    "kharab", "kharaab", "toota", "tooti", "bekar", "bura", "pareshan",
    "pareshani", "ganda", "gandagi", "badbu", "durgandh", "takleef", "musibat",
    "aafat", "darr", "khatra", "andhera", "dhakka", "chori", "hamla", "ghatiya",
    # Hindi
    "खराब", "टूटा", "टूटी", "गंदा", "गंदगी", "बदबू", "परेशान", "परेशानी",
    "दुर्घटना", "खतरा", "अंधेरा", "चोरी", "बीमारी", "शिकायत", "घटिया"
}

POSITIVE_MARKERS = {
    "good", "great", "excellent", "resolved", "fixed", "thank", "thanks",
    "appreciate", "helpful", "satisfied", "clean", "working", "restored",
    "shukriya", "dhanyawad", "theek", "accha", "badhiya", "saf", "dhanyavaad",
    "धन्यवाद", "आभार", "अच्छा", "साफ", "ठीक"
}

INTENSIFIERS = {
    "very", "extremely", "severely", "huge", "urgent", "immediately",
    "bahut", "bohot", "zyada", "sakt", "sakht", "badi", "bada",
    "बहुत", "अत्यंत", "तुरंत", "गंभीर"
}

def analyze_sentiment(text: str) -> Tuple[str, float]:
    """
    Analyzes sentiment of civic complaints.
    Returns (sentiment_label, sentiment_score) where score is between -1.0 and 1.0.
    """
    if not text or not text.strip():
        return ("Neutral", 0.0)
    
    text_lower = text.lower()
    words = re.findall(r'[a-zA-Z\u0900-\u097F]+', text_lower)
    
    neg_count = sum(1 for w in words if w in NEGATIVE_MARKERS)
    pos_count = sum(1 for w in words if w in POSITIVE_MARKERS)
    has_intensifier = any(w in words for w in INTENSIFIERS)
    
    # Base calculation
    if pos_count > neg_count and neg_count == 0:
        score = min(0.9, 0.4 + (pos_count * 0.2))
        return ("Positive", round(score, 2))
    elif neg_count > 0:
        base_neg = -0.4 - (min(neg_count, 4) * 0.12)
        if has_intensifier:
            base_neg -= 0.15
        score = max(-0.95, base_neg)
        return ("Negative", round(score, 2))
    else:
        # Default civic statements (neutral report)
        return ("Neutral", -0.05)
