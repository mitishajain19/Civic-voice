import re
from typing import Tuple

# Common Hinglish stopwords and markers
HINGLISH_TOKENS = {
    "nahi", "nahin", "hai", "hain", "raha", "rahi", "rahe", "mein", "me", "se",
    "ka", "ki", "ke", "ko", "hamare", "humare", "hamara", "humara", "yahan",
    "wahan", "kuch", "bahut", "bohot", "wala", "wali", "wale", "karo", "kijiye",
    "kare", "kripya", "kab", "kyu", "kyun", "kya", "bhai", "log", "din", "dinon",
    "ghante", "kal", "aaj", "ab", "tak", "gaya", "gayi", "gaye", "bhi", "aur",
    "paani", "sadak", "gaddhe", "kachra", "bijli", "naali", "sewer", "line",
    "aadmi", "nagar", "nigam", "problem", "kharaab", "kharab", "toota", "tooti"
}

ENGLISH_COMMON_WORDS = {
    "the", "is", "at", "which", "on", "a", "an", "this", "that", "there",
    "are", "was", "were", "been", "have", "has", "had", "for", "with",
    "about", "against", "between", "into", "through", "during", "before",
    "after", "above", "below", "to", "from", "up", "down", "in", "out",
    "off", "over", "under", "again", "further", "then", "once", "here",
    "our", "locality", "complaint", "issue", "street", "road", "water",
    "supply", "electricity", "garbage", "drainage", "broken", "leakage"
}

def detect_language(text: str) -> Tuple[str, float]:
    """
    Detects language among Hindi, Hinglish, English, or Mixed.
    Returns (language_name, confidence).
    """
    if not text or not text.strip():
        return ("English", 0.5)
    
    # 1. Check for Devanagari script
    devanagari_chars = len(re.findall(r'[\u0900-\u097F]', text))
    total_letters = len(re.findall(r'[a-zA-Z\u0900-\u097F]', text))
    
    if total_letters == 0:
        return ("English", 0.5)
    
    devanagari_ratio = devanagari_chars / total_letters
    
    # High proportion of Devanagari -> Hindi
    if devanagari_ratio > 0.65:
        return ("Hindi", min(0.99, 0.75 + devanagari_ratio * 0.24))
    
    # Mixed Devanagari and Latin
    if 0.15 <= devanagari_ratio <= 0.65:
        return ("Mixed (Hindi + English)", 0.88)
    
    # Latin script analysis: distinguish English vs Hinglish
    tokens = [t.lower() for t in re.findall(r'[a-zA-Z]+', text)]
    if not tokens:
        return ("English", 0.5)
    
    hinglish_matches = sum(1 for t in tokens if t in HINGLISH_TOKENS)
    english_matches = sum(1 for t in tokens if t in ENGLISH_COMMON_WORDS)
    
    hinglish_ratio = hinglish_matches / len(tokens)
    english_ratio = english_matches / len(tokens)
    
    if hinglish_matches >= 2 or hinglish_ratio > 0.15:
        confidence = min(0.98, 0.70 + (hinglish_ratio * 0.28))
        return ("Hinglish", confidence)
    
    if english_ratio > 0.2 or hinglish_matches == 0:
        confidence = min(0.98, 0.75 + (english_ratio * 0.23))
        return ("English", confidence)
    
    return ("English", 0.70)
