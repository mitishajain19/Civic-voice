import json
from typing import List, Dict, Any, Tuple
import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.metrics.pairwise import cosine_distances

def run_semantic_clustering(
    complaints: List[Dict[str, Any]],
    min_samples: int = 3,
    eps: float = 0.20
) -> Tuple[List[Dict[str, Any]], Dict[str, int]]:
    """
    Groups complaints into semantic clusters using density-based clustering (DBSCAN/HDBSCAN principles)
    over normalized 384-dimensional embeddings with cosine distance metric.
    
    Returns:
    - clusters_data: List of rich cluster summary objects
    - complaint_cluster_map: Map of complaint_id -> cluster_id
    """
    if not complaints or len(complaints) < min_samples:
        return ([], {})

    embeddings = []
    valid_complaints = []
    
    for c in complaints:
        emb = c.get("embedding")
        if emb and len(emb) == 384:
            embeddings.append(emb)
            valid_complaints.append(c)

    if len(valid_complaints) < min_samples:
        return ([], {})

    X = np.array(embeddings, dtype=np.float32)
    # Cosine distance matrix: 1 - cosine_similarity
    dist_matrix = cosine_distances(X)

    # Density-based clustering (HDBSCAN/DBSCAN semantics)
    db = DBSCAN(eps=eps, min_samples=min_samples, metric="precomputed")
    labels = db.fit_predict(dist_matrix)

    clusters_map = {}
    complaint_cluster_map = {}

    for idx, label in enumerate(labels):
        comp = valid_complaints[idx]
        comp_id = comp["id"]
        
        if label == -1:
            # Noise point - not assigned to any cluster
            complaint_cluster_map[comp_id] = None
            continue
        
        complaint_cluster_map[comp_id] = int(label) + 1 # 1-based cluster IDs
        
        if label not in clusters_map:
            clusters_map[label] = {
                "indices": [],
                "complaints": []
            }
        clusters_map[label]["indices"].append(idx)
        clusters_map[label]["complaints"].append(comp)

    # Generate cluster summaries
    cluster_results = []
    for label, data in sorted(clusters_map.items(), key=lambda x: len(x[1]["complaints"]), reverse=True):
        cluster_id = int(label) + 1
        comp_list = data["complaints"]
        indices = data["indices"]
        cluster_embeddings = X[indices]
        
        # Calculate centroid
        centroid = np.mean(cluster_embeddings, axis=0)
        centroid = centroid / (np.linalg.norm(centroid) + 1e-9)
        
        # Find representative complaint (closest to centroid)
        sims = np.dot(cluster_embeddings, centroid)
        rep_idx = int(np.argmax(sims))
        representative_comp = comp_list[rep_idx]
        avg_similarity = float(np.mean(sims))

        # Category mode
        cat_counts = {}
        for c in comp_list:
            cat = c.get("category", "Other")
            cat_counts[cat] = cat_counts.get(cat, 0) + 1
        main_category = max(cat_counts, key=cat_counts.get)
        
        # Languages and Localities represented
        languages = list(set(c.get("language", "English") for c in comp_list if c.get("language")))
        localities = list(set(c.get("locality", "Indore") for c in comp_list if c.get("locality")))

        # Extract top keywords from complaints in this cluster
        all_words = []
        for c in comp_list:
            text = c.get("complaint_text", "").lower()
            tokens = [w for w in text.split() if len(w) > 3 and w not in ["this", "that", "there", "have", "with", "from", "mein", "raha", "nahi", "hain"]]
            all_words.extend(tokens)
            
        freq = {}
        for w in all_words:
            freq[w] = freq.get(w, 0) + 1
        top_keywords = [w for w, _ in sorted(freq.items(), key=lambda x: x[1], reverse=True)[:6]]

        # Cluster title creation
        cluster_code = f"CL-{cluster_id:03d}"
        if main_category == "Water Supply":
            title = "Water Supply Disruption & Low Pressure"
        elif main_category == "Roads":
            title = "Damaged Roads & Severe Potholes"
        elif main_category == "Sanitation":
            title = "Irregular Garbage Collection & Waste Accumulation"
        elif main_category == "Electricity":
            title = "Power Outages & Hazardous Transformer Sparks"
        elif main_category == "Drainage":
            title = "Choked Sewage & Open Manhole Overflow"
        elif main_category == "Streetlights":
            title = "Non-functional Streetlights & Dark Spots"
        elif main_category == "Public Safety":
            title = "Stray Animals & Night Nuisance"
        elif main_category == "Public Health":
            title = "Mosquito Breeding & Sanitation Need"
        else:
            title = f"{main_category} Collective Civic Issue"

        # Observed dates
        dates = [c.get("created_at") for c in comp_list if c.get("created_at")]
        dates.sort()
        first_date = dates[0] if dates else None
        last_date = dates[-1] if dates else None

        cluster_results.append({
            "id": cluster_id,
            "cluster_code": cluster_code,
            "title": title,
            "category": main_category,
            "department_name": representative_comp.get("department_name", "Municipal Corporation"),
            "total_complaints": len(comp_list),
            "representative_text": representative_comp.get("complaint_text", ""),
            "keywords": top_keywords,
            "languages": languages,
            "localities": localities,
            "avg_similarity": round(avg_similarity, 3),
            "status": "Active",
            "first_observed_at": first_date,
            "last_observed_at": last_date,
            "complaints": [
                {
                    "id": c["id"],
                    "text": c.get("complaint_text", ""),
                    "category": c.get("category", ""),
                    "language": c.get("language", ""),
                    "urgency": c.get("urgency", ""),
                    "locality": c.get("locality", ""),
                    "created_at": str(c.get("created_at", ""))
                }
                for c in comp_list
            ]
        })

    return (cluster_results, complaint_cluster_map)
