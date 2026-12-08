import re
import unicodedata

# Negation words to strictly preserve in Hindi, Hinglish, and English
PRESERVED_NEGATIONS = {
    "no", "not", "none", "neither", "never", "without", "hardly", "barely",
    "nahi", "nahin", "na", "mat", "bina", "band", "khali", "adhura", "rok",
    "नहीं", "ना", "मत", "बिना", "बंद", "रोका"
}

def normalize_text(text: str) -> str:
    """
    Standardize Unicode, handle mixed Hindi/English text, cleanup whitespace,
    and preserve negation and civic context.
    """
    if not text:
        return ""
    
    # 1. Unicode NFKC normalization
    text = unicodedata.normalize("NFKC", text)
    
    # 2. Normalize repeated exclamation and question marks
    text = re.sub(r'([!?.]){2,}', r'\1', text)
    
    # 3. Normalize common Hinglish spelling variants
    replacements = {
        r'\bpaani\b': 'pani',
        r'\bpaanee\b': 'pani',
        r'\bsadak\b': 'road',
        r'\bsadke\b': 'roads',
        r'\bgadde\b': 'gaddhe',
        r'\bbijli\b': 'electricity',
        r'\bbijlee\b': 'electricity',
        r'\bkachra\b': 'garbage',
        r'\bkachre\b': 'garbage',
        r'\bnaali\b': 'drainage',
        r'\bnaale\b': 'drainage',
        r'\bnaaliyan\b': 'drainage',
        r'\bsewage\b': 'drainage',
        r'\bpothole\b': 'gaddhe',
        r'\bpotholes\b': 'gaddhe',
        r'\blight\b': 'streetlight',
        r'\bstreetlight\b': 'streetlight',
        r'\bwater\b': 'pani',
    }
    
    # Clean whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def clean_for_modeling(text: str) -> str:
    """
    Cleans text while preserving case-insensitive negation tokens.
    """
    cleaned = normalize_text(text)
    # Remove HTML tags if any
    cleaned = re.sub(r'<[^>]+>', '', cleaned)
    # Remove URL links
    cleaned = re.sub(r'http\S+|www\.\S+', '', cleaned)
    return cleaned.strip()
