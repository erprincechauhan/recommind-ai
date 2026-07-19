# recommind-ai/backend/engine/__init__.py

import os
import json
from typing import List, Dict, Any, Tuple
from .preprocess import preprocess_text, build_composite_document
from .vectorize import RecomMindVectorizer
from .similarity import compute_cosine_similarity
from .rank import rank_resources
from .explain import explain_recommendation
from backend.config.thresholds import (
    MIN_SIMILARITY_THRESHOLD,
    MIN_INTERESTS,
    DEFAULT_N,
    MAX_N,
    EXPLANATION_TOP_K
)

# Static interest taxonomy
TAXONOMY = {
    "Languages": ["Python", "Java", "JavaScript"],
    "AI/Data": [
        "Machine Learning", 
        "Deep Learning", 
        "Artificial Intelligence", 
        "Data Science", 
        "Computer Vision", 
        "NLP"
    ],
    "Infrastructure": ["Cloud Computing", "DevOps", "Docker", "Automation"],
    "Web": ["Web Development", "Frontend", "Backend", "React"],
    "Security": ["Cyber Security"],
    "Foundations": ["Computer Science Fundamentals", "Data Structures & Algorithms"]
}

class RecomMindEngine:
    def __init__(self, seed_dataset_path: str):
        self.seed_dataset_path = seed_dataset_path
        self.resources: List[Dict[str, Any]] = []
        self.preprocessed_docs: List[str] = []
        self.vectorizer = RecomMindVectorizer()
        self.resource_matrix = None
        
        # Token to label mapping for explanation layer
        self.token_to_label: Dict[str, str] = {}
        
        # Initialize
        self.load_dataset()
        self.build_token_to_label_map()
        self.fit_engine()

    def load_dataset(self):
        """Load resources seed dataset into memory."""
        if not os.path.exists(self.seed_dataset_path):
            raise FileNotFoundError(f"Seed dataset file not found at: {self.seed_dataset_path}")
            
        with open(self.seed_dataset_path, "r", encoding="utf-8") as f:
            self.resources = json.load(f)
            
        if not self.resources:
            raise ValueError("Seed dataset is empty.")

    def build_token_to_label_map(self):
        """
        Build mapping from preprocessed tokens/phrases back to human-readable taxonomy interests.
        Used by the explanation layer (Stage 6) to translate matching TF-IDF terms.
        """
        for group, interests in TAXONOMY.items():
            for interest in interests:
                # Preprocess interest to see what tokens it maps to
                preprocessed = preprocess_text(interest)
                if not preprocessed:
                    continue
                    
                # 1. Map the full preprocessed phrase (for bigrams/n-grams)
                self.token_to_label[preprocessed] = interest
                
                # 2. Map individual words in case of unigram matching
                words = preprocessed.split()
                for w in words:
                    # Avoid overwriting with a shorter or less specific match if already exists
                    if w not in self.token_to_label:
                        self.token_to_label[w] = interest

    def fit_engine(self):
        """Fit the vectorizer on composite documents built from catalog resources."""
        self.preprocessed_docs = []
        for res in self.resources:
            comp_doc = build_composite_document(
                tags=res.get("tags", []),
                category=res.get("category", ""),
                title=res.get("title", ""),
                description=res.get("description", "")
            )
            prep_doc = preprocess_text(comp_doc)
            self.preprocessed_docs.append(prep_doc)
            
        _, self.resource_matrix = self.vectorizer.fit(self.preprocessed_docs)

    def recommend(self, selected_interests: List[str], limit: int = DEFAULT_N) -> Tuple[List[Dict[str, Any]], bool]:
        """
        Orchestrate recommendation generation (Stages 3 to 6):
        1. Preprocess user interests
        2. Transform user interests to TF-IDF vector
        3. Compute Cosine Similarity
        4. Filter by threshold, sort and tie-break
        5. Generate explanation strings
        """
        # Validate selection
        if len(selected_interests) < MIN_INTERESTS:
            raise ValueError(f"At least {MIN_INTERESTS} interests must be selected.")
            
        # 1. Preprocess selected interests
        user_text = preprocess_text(" ".join(selected_interests))
        
        # 2. Transform to user vector
        user_vector = self.vectorizer.transform(user_text)
        
        # 3. Compute cosine similarity
        scores = compute_cosine_similarity(user_vector, self.resource_matrix)
        
        # 4. Rank resources
        ranked_resources_with_scores, fallback = rank_resources(
            resources=self.resources,
            scores=scores,
            limit=limit,
            min_threshold=MIN_SIMILARITY_THRESHOLD
        )
        
        # 5. Generate explanations
        recommendations = []
        vocab = self.vectorizer.vectorizer.vocabulary_
        
        for res, score, idx in ranked_resources_with_scores:
            res_vector = self.resource_matrix[idx]
            
            explanation, matched_labels = explain_recommendation(
                user_vector=user_vector,
                resource_vector=res_vector,
                score=score,
                vocabulary=vocab,
                token_to_label=self.token_to_label,
                top_k=EXPLANATION_TOP_K,
                fallback=fallback
            )
            
            # Build output item
            item = dict(res)
            item["similarity"] = round(score, 4)
            item["matched_terms"] = matched_labels
            item["explanation"] = explanation
            recommendations.append(item)
            
        return recommendations, fallback

    def recommend_similar(self, resource_id: str, limit: int = DEFAULT_N) -> List[Dict[str, Any]]:
        """
        Generate 'More like this' recommendations based on resource-to-resource similarity.
        Phrases explanation relative to the source resource title.
        """
        # Find index of target resource
        source_idx = -1
        source_res = None
        for idx, res in enumerate(self.resources):
            if res["id"] == resource_id:
                source_idx = idx
                source_res = res
                break
                
        if source_idx == -1 or source_res is None:
            raise ValueError(f"Resource with ID '{resource_id}' not found.")
            
        # Get source vector
        source_vector = self.resource_matrix[source_idx]
        
        # Compute similarities against all resources
        scores = compute_cosine_similarity(source_vector, self.resource_matrix)
        
        # Filter out the source resource itself by setting its score to -1.0
        scores_modified = scores.copy()
        scores_modified[source_idx] = -1.0
        
        # Rank resources
        ranked_resources_with_scores, fallback = rank_resources(
            resources=self.resources,
            scores=scores_modified,
            limit=limit,
            min_threshold=MIN_SIMILARITY_THRESHOLD
        )
        
        recommendations = []
        vocab = self.vectorizer.vectorizer.vocabulary_
        
        for res, score, idx in ranked_resources_with_scores:
            res_vector = self.resource_matrix[idx]
            
            # Standard terms extraction
            _, matched_labels = explain_recommendation(
                user_vector=source_vector,
                resource_vector=res_vector,
                score=score,
                vocabulary=vocab,
                token_to_label=self.token_to_label,
                top_k=EXPLANATION_TOP_K,
                fallback=fallback
            )
            
            # Phrase explanation relative to the source resource
            sim_percent = int(round(score * 100))
            if fallback or not matched_labels:
                explanation = f"Recommended based on overall popularity similarity to '{source_res['title']}'."
            else:
                if len(matched_labels) == 1:
                    explanation = f"Recommended because it shares strong topical overlap in {matched_labels[0]} (Similarity: {sim_percent}%) with {source_res['title']}."
                elif len(matched_labels) == 2:
                    explanation = f"Recommended because it shares strong topical overlap in {matched_labels[0]} and {matched_labels[1]} (Similarity: {sim_percent}%) with {source_res['title']}."
                else:
                    items_str = ", ".join(matched_labels[:-1]) + f", and {matched_labels[-1]}"
                    explanation = f"Recommended because it shares strong topical overlap in {items_str} (Similarity: {sim_percent}%) with {source_res['title']}."
            
            # Build output item
            item = dict(res)
            item["similarity"] = round(score, 4)
            item["matched_terms"] = matched_labels
            item["explanation"] = explanation
            recommendations.append(item)
            
        return recommendations
