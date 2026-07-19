# recommind-ai/backend/engine/rank.py

from typing import List, Dict, Any, Tuple
from datetime import datetime

def parse_date(date_str: str) -> float:
    """Parse date string YYYY-MM-DD into a timestamp. Fallback to 0 if parsing fails."""
    try:
        return datetime.strptime(date_str, "%Y-%m-%d").timestamp()
    except Exception:
        return 0.0

def rank_resources(
    resources: List[Dict[str, Any]], 
    scores: List[float], 
    limit: int, 
    min_threshold: float = 0.05
) -> Tuple[List[Tuple[Dict[str, Any], float]], bool]:
    """
    Rank resources by similarity score, filtering by threshold and applying tie-breaking logic.
    Tie-breaking order (SAD §7.5):
      higher rating -> higher popularity -> more recent created_at -> lexicographic id.
      
    Returns a list of tuple (resource_dict, score) and a boolean indicating if it fell back to popularity
    (fallback = True if no resource scores above threshold).
    """
    scored_items = []
    for i, res in enumerate(resources):
        score = float(scores[i])
        scored_items.append((res, score, i))

    # Filter items above threshold
    filtered_items = [item for item in scored_items if item[1] >= min_threshold]
    
    fallback = False
    if not filtered_items:
        # SAD §9.0 Fallback strategy: no resource scores above threshold, fallback: true,
        # rank by rating/popularity. In this case, similarity scores are treated as 0.0
        fallback = True
        filtered_items = [(res, 0.0, i) for i, res in enumerate(resources)]

    # Deduplicate by id (keep the one with the higher score, or first occurrence if same score)
    seen_ids = set()
    deduplicated = []
    
    # Pre-sort by score descending to ensure we keep the highest scoring version of duplicates
    filtered_items.sort(key=lambda x: x[1], reverse=True)
    
    for res, score, orig_idx in filtered_items:
        res_id = res["id"]
        if res_id not in seen_ids:
            seen_ids.add(res_id)
            deduplicated.append((res, score, orig_idx))

    # Apply tie-breaking sort key
    # In python, list.sort() is stable. Sorting with a tuple key is clean.
    # We want:
    # 1. Similarity score DESCENDING (negative score ascending)
    # 2. Rating DESCENDING (negative rating ascending)
    # 3. Popularity DESCENDING (negative popularity ascending)
    # 4. Created_at DESCENDING (negative timestamp ascending)
    # 5. Id ASCENDING (lexicographical string ascending)
    def get_sort_key(item):
        res, score, _ = item
        rating = float(res.get("rating", 0.0))
        popularity = int(res.get("popularity", 0))
        created_timestamp = parse_date(res.get("created_at", ""))
        res_id = res.get("id", "")
        
        return (
            -score, 
            -rating, 
            -popularity, 
            -created_timestamp, 
            res_id
        )

    deduplicated.sort(key=get_sort_key)

    # Return top N results
    top_n = deduplicated[:limit]
    
    # Format return value as list of (resource, score, orig_idx)
    return [(item[0], item[1], item[2]) for item in top_n], fallback
