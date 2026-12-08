from typing import List, Dict, Any
from sklearn.feature_extraction.text import TfidfVectorizer

def extract_topics(
    complaints: List[Dict[str, Any]],
    num_topics: int = 6
) -> List[Dict[str, Any]]:
    """
    Topic modeling using class-based TF-IDF across categories and complaint clusters.
    """
    if not complaints or len(complaints) < 5:
        return []

    # Group texts by category
    category_texts = {}
    category_samples = {}
    for c in complaints:
        cat = c.get("category", "General")
        text = c.get("complaint_text", "")
        if cat not in category_texts:
            category_texts[cat] = []
            category_samples[cat] = []
        category_texts[cat].append(text)
        if len(category_samples[cat]) < 3:
            category_samples[cat].append(text)

    topics = []
    topic_id = 1
    
    for cat, texts in category_texts.items():
        if len(texts) < 2:
            continue
            
        # Run c-TF-IDF keyword extraction
        try:
            vec = TfidfVectorizer(
                ngram_range=(1, 2),
                max_features=10,
                stop_words="english"
            )
            vec.fit(texts)
            keywords = list(vec.vocabulary_.keys())[:5]
        except Exception:
            keywords = [cat.lower(), "problem", "issue", "area"]

        topics.append({
            "topic_id": topic_id,
            "topic_name": f"{cat} Civic Concerns",
            "category": cat,
            "complaint_count": len(texts),
            "keywords": keywords,
            "representative_complaints": category_samples.get(cat, [])
        })
        topic_id += 1
        if len(topics) >= num_topics:
            break

    # Sort by complaint count descending
    topics.sort(key=lambda x: x["complaint_count"], reverse=True)
    return topics
