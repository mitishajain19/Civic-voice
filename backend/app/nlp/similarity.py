from typing import List, Dict, Any
import numpy as np

def cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
    """
    Computes cosine similarity between two vectors.
    """
    a = np.array(vec_a, dtype=np.float32)
    b = np.array(vec_b, dtype=np.float32)
    
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    
    if norm_a == 0 or norm_b == 0:
        return 0.0
    
    similarity = float(np.dot(a, b) / (norm_a * norm_b))
    return max(0.0, min(1.0, similarity))

def search_top_similar(
    query_vector: List[float],
    candidate_complaints: List[Dict[str, Any]],
    top_k: int = 5,
    min_threshold: float = 0.55
) -> List[Dict[str, Any]]:
    """
    Ranks candidate complaints by cosine similarity to query vector.
    """
    scored = []
    for item in candidate_complaints:
        emb = item.get("embedding")
        if not emb or len(emb) != len(query_vector):
            continue
        sim = cosine_similarity(query_vector, emb)
        if sim >= min_threshold:
            scored.append({
                **item,
                "similarity_score": round(sim, 3)
            })
            
    # Sort descending
    scored.sort(key=lambda x: x["similarity_score"], reverse=True)
    return scored[:top_k]
