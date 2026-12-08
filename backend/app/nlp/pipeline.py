from typing import Dict, Any, List
from app.nlp.preprocessing import clean_for_modeling
from app.nlp.language_detection import detect_language
from app.nlp.classification import classifier
from app.nlp.sentiment import analyze_sentiment
from app.nlp.ner import extract_entities
from app.nlp.embeddings import embedder
from app.nlp.urgency import predict_urgency
from app.nlp.similarity import search_top_similar

def process_complaint_nlp(text: str, stored_complaints: List[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Executes the end-to-end NLP pipeline for a single complaint:
    1. Preprocessing & Unicode normalization
    2. Language identification (Hindi, English, Hinglish, Mixed)
    3. Category classification & department assignment
    4. Multilingual sentiment scoring
    5. Civic Named Entity Recognition (locations, durations, services, infrastructure)
    6. 384-dimensional dense semantic embedding generation
    7. Urgency prediction with explainable reason
    8. Nearest-neighbor similar complaint discovery
    """
    cleaned_text = clean_for_modeling(text)
    
    # 1. Language detection
    lang, lang_conf = detect_language(text)
    
    # 2. Classification
    category, cat_conf, cat_probs, department = classifier.classify(cleaned_text)
    
    # 3. Sentiment
    sentiment, sentiment_score = analyze_sentiment(cleaned_text)
    
    # 4. NER
    entities = extract_entities(text)
    
    # 5. Semantic Embedding
    embedding = embedder.get_embedding(cleaned_text)
    
    # 6. Urgency
    urgency, urgency_score, urgency_reason = predict_urgency(cleaned_text, category)
    
    # 7. Similar complaints
    similar_matches = []
    if stored_complaints:
        similar_matches = search_top_similar(embedding, stored_complaints, top_k=5, min_threshold=0.60)

    return {
        "original_text": text,
        "cleaned_text": cleaned_text,
        "language": lang,
        "language_confidence": lang_conf,
        "category": category,
        "category_confidence": cat_conf,
        "category_probabilities": cat_probs,
        "department": department,
        "sentiment": sentiment,
        "sentiment_score": sentiment_score,
        "urgency": urgency,
        "urgency_score": urgency_score,
        "urgency_reason": urgency_reason,
        "entities": entities,
        "embedding": embedding,
        "embedding_dimension": len(embedding),
        "similar_stored_complaints": similar_matches
    }
