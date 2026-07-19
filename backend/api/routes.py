# recommind-ai/backend/api/routes.py

from fastapi import APIRouter, Request, Query, HTTPException, status
from typing import Optional, List
from backend.schemas.models import (
    CategoriesResponse, 
    CategoryGroup, 
    ResourcesResponse, 
    Resource,
    RecommendRequest, 
    RecommendResponse,
    RecommendationItem
)
from backend.engine import TAXONOMY

router = APIRouter(prefix="/api/v1")

@router.get(
    "/categories", 
    response_model=CategoriesResponse,
    summary="Get interest taxonomy categories"
)
async def get_categories():
    """Returns the static interest taxonomy grouped by category name for the frontend selection interface."""
    groups = [
        CategoryGroup(group=group, interests=interests)
        for group, interests in TAXONOMY.items()
    ]
    return CategoriesResponse(categories=groups)

@router.get(
    "/resources", 
    response_model=ResourcesResponse,
    summary="Browse and filter the resource catalog"
)
async def get_resources(
    request: Request,
    category: Optional[str] = Query(None, description="Filter resources by category"),
    resource_type: Optional[str] = Query(None, description="Filter resources by type"),
    difficulty: Optional[str] = Query(None, description="Filter resources by difficulty"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page")
):
    """
    Returns a paginated list of resources in the catalog, optionally filtered by category,
    resource type, and difficulty.
    """
    engine = request.app.state.engine
    all_resources = engine.resources
    
    # Filter
    filtered = []
    for res in all_resources:
        if category and res.get("category", "").lower() != category.lower():
            continue
        if resource_type and res.get("resource_type", "").lower() != resource_type.lower():
            continue
        if difficulty and res.get("difficulty", "").lower() != difficulty.lower():
            continue
        filtered.append(res)
        
    # Paginate
    total = len(filtered)
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paginated = filtered[start_idx:end_idx]
    
    # Parse into schemas
    resources_list = [Resource(**res) for res in paginated]
    return ResourcesResponse(resources=resources_list, total=total)

@router.post(
    "/recommend", 
    response_model=RecommendResponse,
    summary="Generate personalized learning resource recommendations"
)
async def get_recommendations(request: Request, body: RecommendRequest):
    """
    Generates content-based learning resource recommendations based on the user's selected interests.
    Uses TF-IDF + Cosine Similarity with tie-breakers and generates explanation text.
    """
    engine = request.app.state.engine
    
    try:
        recommendations, fallback = engine.recommend(
            selected_interests=body.selected_interests,
            limit=body.limit
        )
        
        items = [RecommendationItem(**rec) for rec in recommendations]
        return RecommendResponse(recommendations=items, fallback=fallback)
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred during recommendation: {str(e)}"
        )

@router.get(
    "/recommend/{id}", 
    response_model=RecommendResponse,
    summary="Get resources similar to a target resource ('More like this')"
)
async def get_recommendations_similar(
    id: str,
    request: Request,
    limit: int = Query(3, ge=1, le=20, description="Number of recommendations to return")
):
    """
    Returns recommendations for resources similar to a target resource ID.
    Phrases explanations relative to the target resource title.
    """
    engine = request.app.state.engine
    
    try:
        recommendations = engine.recommend_similar(resource_id=id, limit=limit)
        items = [RecommendationItem(**rec) for rec in recommendations]
        return RecommendResponse(recommendations=items, fallback=False)
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred: {str(e)}"
        )
