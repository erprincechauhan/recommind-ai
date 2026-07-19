# recommind-ai/backend/schemas/models.py

from pydantic import BaseModel, Field
from typing import List, Optional

class Resource(BaseModel):
    id: str
    title: str
    description: str
    category: str
    tags: List[str]
    resource_type: str
    difficulty: str
    estimated_duration: str
    rating: float
    author: Optional[str] = None
    provider: str
    thumbnail: Optional[str] = ""
    url: str
    popularity: int
    created_at: str

class CategoryGroup(BaseModel):
    group: str
    interests: List[str]

class CategoriesResponse(BaseModel):
    categories: List[CategoryGroup]

class ResourcesResponse(BaseModel):
    resources: List[Resource]
    total: int

class RecommendRequest(BaseModel):
    selected_interests: List[str] = Field(..., min_items=3)
    limit: Optional[int] = Field(default=3, ge=1, le=20)

class RecommendationItem(BaseModel):
    id: str
    title: str
    description: str
    category: str
    tags: List[str]
    resource_type: str
    difficulty: str
    estimated_duration: str
    rating: float
    author: Optional[str] = None
    provider: str
    thumbnail: Optional[str] = ""
    url: str
    similarity: float
    matched_terms: List[str]
    explanation: str

class RecommendResponse(BaseModel):
    recommendations: List[RecommendationItem]
    fallback: bool

class ErrorResponse(BaseModel):
    detail: str
