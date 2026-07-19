# recommind-ai/backend/engine/explain.py

from typing import List, Dict, Tuple
import numpy as np

def explain_recommendation(
    user_vector: object, 
    resource_vector: object, 
    score: float, 
    vocabulary: Dict[str, int], 
    token_to_label: Dict[str, str], 
    top_k: int = 3,
    fallback: bool = False
) -> Tuple[str, List[str]]:
    """
    Stage 6 — Explainable AI (XAI) Layer.
    Computes the contribution of each term to the similarity score using the elementwise
    product of the user's vector and the resource's vector.
    
    Returns:
      A tuple of (explanation_sentence_string, list_of_matched_human_labels).
    """
    if fallback:
        return "Recommended based on overall popularity — no strong topical match was found for your selected interests.", []

    # Get elementwise product of user vector and resource vector
    # user_vector and resource_vector are shape (1, vocab_size) sparse matrices
    contribution = user_vector.multiply(resource_vector).tocoo()
    
    # Map index to vocabulary term
    index_to_term = {idx: term for term, idx in vocabulary.items()}
    
    term_contributions = []
    for col, val in zip(contribution.col, contribution.data):
        if val > 0:
            term = index_to_term.get(col)
            if term:
                term_contributions.append((term, val))
                
    # Sort term contributions descending by value
    term_contributions.sort(key=lambda x: x[1], reverse=True)
    
    # Map terms to human-readable taxonomy labels
    matched_labels = []
    seen_labels = set()
    
    # Phase 1: Try exact matching of terms (including bigrams) to taxonomy labels
    for term, val in term_contributions:
        label = token_to_label.get(term)
        if label and label not in seen_labels:
            seen_labels.add(label)
            matched_labels.append(label)
            
        if len(matched_labels) >= top_k:
            break
            
    # Phase 2: If we need more terms, split bigrams and try matching individual tokens
    if len(matched_labels) < top_k:
        for term, val in term_contributions:
            # Only split if it's a bigram/multi-word term
            if " " in term:
                for subterm in term.split():
                    label = token_to_label.get(subterm)
                    if label and label not in seen_labels:
                        seen_labels.add(label)
                        matched_labels.append(label)
                    if len(matched_labels) >= top_k:
                        break
            if len(matched_labels) >= top_k:
                break
                
    # Phase 3: If still no matched terms, fallback to capitalized raw terms
    if not matched_labels:
        for term, val in term_contributions[:top_k]:
            cap_term = term.title()
            matched_labels.append(cap_term)
            
    if not matched_labels:
        return "Recommended based on overall popularity — no strong topical match was found for your selected interests.", []
        
    # Format similarity percentage
    sim_percent = int(round(score * 100))
    
    # Format the explanation sentence based on the number of matched terms
    if len(matched_labels) == 1:
        sentence = f"Recommended because: Matches your interest in {matched_labels[0]} (Similarity: {sim_percent}%)."
    elif len(matched_labels) == 2:
        sentence = f"Recommended because: Matches your interest in {matched_labels[0]} and {matched_labels[1]} (Similarity: {sim_percent}%)."
    else:
        # 3 or more
        items_str = ", ".join(matched_labels[:-1]) + f", and {matched_labels[-1]}"
        sentence = f"Recommended because: Matches your interest in {items_str} (Similarity: {sim_percent}%)."
        
    return sentence, matched_labels
