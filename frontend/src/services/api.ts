// recommind-ai/frontend/src/services/api.ts

import type { 
  CategoriesResponse, 
  ResourcesResponse, 
  RecommendResponse 
} from '../types';

const BASE_URL = 'http://127.0.0.1:8001/api/v1';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorDetail = 'An error occurred';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errorDetail;
    } catch {
      errorDetail = response.statusText || errorDetail;
    }
    throw new Error(errorDetail);
  }
  return response.json() as Promise<T>;
}

export const api = {
  async getCategories(): Promise<CategoriesResponse> {
    const response = await fetch(`${BASE_URL}/categories`);
    return handleResponse<CategoriesResponse>(response);
  },

  async getResources(params?: {
    category?: string;
    resource_type?: string;
    difficulty?: string;
    page?: number;
    page_size?: number;
  }): Promise<ResourcesResponse> {
    const url = new URL(`${BASE_URL}/resources`);
    if (params) {
      if (params.category) url.searchParams.append('category', params.category);
      if (params.resource_type) url.searchParams.append('resource_type', params.resource_type);
      if (params.difficulty) url.searchParams.append('difficulty', params.difficulty);
      if (params.page) url.searchParams.append('page', String(params.page));
      if (params.page_size) url.searchParams.append('page_size', String(params.page_size));
    }
    const response = await fetch(url.toString());
    return handleResponse<ResourcesResponse>(response);
  },

  async getRecommendations(selectedInterests: string[], limit: number = 3): Promise<RecommendResponse> {
    const response = await fetch(`${BASE_URL}/recommend`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        selected_interests: selectedInterests,
        limit,
      }),
    });
    return handleResponse<RecommendResponse>(response);
  },

  async getSimilarRecommendations(id: string, limit: number = 3): Promise<RecommendResponse> {
    const response = await fetch(`${BASE_URL}/recommend/${id}?limit=${limit}`);
    return handleResponse<RecommendResponse>(response);
  }
};
