# recommind-ai/backend/engine/similarity.py

from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def compute_cosine_similarity(user_vector: object, resource_matrix: object) -> np.ndarray:
    """
    Compute cosine similarity between a single user vector (1, vocab_size)
    and the resource matrix (num_resources, vocab_size).
    Returns a 1D numpy array of similarity scores.
    """
    # cosine_similarity returns a 2D array of shape (1, num_resources)
    scores = cosine_similarity(user_vector, resource_matrix)
    return scores[0]
