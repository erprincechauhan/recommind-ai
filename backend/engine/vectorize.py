# recommind-ai/backend/engine/vectorize.py

from sklearn.feature_extraction.text import TfidfVectorizer
from typing import List, Tuple
import numpy as np

class RecomMindVectorizer:
    def __init__(self):
        # ngram_range=(1,2) as specified in SAD §6.5
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            token_pattern=r"\b\w+\b"  # keeps single-character words if any, but preprocess already filters
        )
        self.fitted = False

    def fit(self, preprocessed_documents: List[str]) -> Tuple[TfidfVectorizer, object]:
        """
        Fit the TfidfVectorizer on the preprocessed composite documents of all resources.
        Returns the vectorizer and the sparse resource matrix.
        """
        resource_matrix = self.vectorizer.fit_transform(preprocessed_documents)
        self.fitted = True
        return self.vectorizer, resource_matrix

    def transform(self, preprocessed_text: str) -> object:
        """
        Transform a single preprocessed user interest string into a sparse TF-IDF vector.
        """
        if not self.fitted:
            raise ValueError("Vectorizer must be fitted before transformation.")
        return self.vectorizer.transform([preprocessed_text])
