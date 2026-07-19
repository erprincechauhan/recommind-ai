# recommind-ai/backend/tests/test_engine.py

import os
import pytest
from backend.engine import RecomMindEngine

@pytest.fixture
def engine():
    # Load engine with the seed dataset relative to this file
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_path = os.path.join(base_dir, "..", "..", "dataset", "seed", "resources.json")
    return RecomMindEngine(seed_dataset_path=dataset_path)

def test_engine_initialization(engine):
    assert len(engine.resources) > 0
    assert engine.resource_matrix is not None
    assert len(engine.token_to_label) > 0

def test_recommend_success(engine):
    # Valid input with 3 interests
    selected = ["Python", "Automation", "Machine Learning"]
    recommendations, fallback = engine.recommend(selected, limit=3)
    
    assert len(recommendations) == 3
    assert not fallback
    for item in recommendations:
        assert "similarity" in item
        assert "matched_terms" in item
        assert "explanation" in item
        assert "title" in item
        assert item["similarity"] > 0

def test_recommend_validation_error(engine):
    # Invalid input with less than 3 interests
    selected = ["Python"]
    with pytest.raises(ValueError, match="At least 3 interests must be selected"):
        engine.recommend(selected)

def test_recommend_fallback(engine):
    # Search for completely non-existent terms (or words that yield no TF-IDF similarity above 0.05)
    selected = ["Cyber Security", "DevOps", "Java"]
    # Wait, some resources might match. To force fallback, let's use non-overlapping words that don't match any resource tags/descriptions.
    # But wait, our seed dataset has tags for almost all interests. Let's try to pass random words that are not in the taxonomy but are valid lists.
    # Note that recommend() validates inputs if they are not in taxonomy? Wait, recommend() validates only the count of interests, not whether they are inside taxonomy.
    # Let's pass three obscure strings to see if it triggers fallback
    selected = ["UnknownInterestOne", "UnknownInterestTwo", "UnknownInterestThree"]
    recommendations, fallback = engine.recommend(selected, limit=3)
    
    assert fallback
    assert len(recommendations) == 3
    for item in recommendations:
        assert item["similarity"] == 0.0
        assert "popularity" in item["explanation"] or "overall popularity" in item["explanation"]

def test_tie_breaking(engine):
    # We can inspect the order of recommended items when scores are identical (e.g. in fallback)
    selected = ["UnknownInterestOne", "UnknownInterestTwo", "UnknownInterestThree"]
    recommendations, fallback = engine.recommend(selected, limit=5)
    
    assert fallback
    # The items should be sorted descending by: rating -> popularity -> created_at -> id
    for i in range(len(recommendations) - 1):
        curr = recommendations[i]
        nxt = recommendations[i+1]
        
        # Tie-breaker 1: Rating
        if curr["rating"] > nxt["rating"]:
            continue
        elif curr["rating"] == nxt["rating"]:
            # Tie-breaker 2: Popularity
            if curr["popularity"] > nxt["popularity"]:
                continue
            elif curr["popularity"] == nxt["popularity"]:
                # Tie-breaker 3: Created At
                if curr["created_at"] >= nxt["created_at"]:
                    continue
                # Lexicographical id check
                else:
                    assert curr["id"] < nxt["id"]

def test_recommend_similar(engine):
    # Target resource: Python for Everybody (res_001)
    similar = engine.recommend_similar("res_001", limit=3)
    
    assert len(similar) == 3
    # Check that res_001 itself is not in recommendations
    for item in similar:
        assert item["id"] != "res_001"
        assert "Python" in item["explanation"] or "overlapping" in item["explanation"]
