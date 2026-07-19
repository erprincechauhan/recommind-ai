// recommind-ai/frontend/src/types/index.ts

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  resource_type: 'course' | 'tutorial' | 'documentation' | 'book' | 'article' | 'practice_platform';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimated_duration: string;
  rating: number;
  author?: string;
  provider: string;
  thumbnail?: string;
  url: string;
  popularity: number;
  created_at: string;
}

export interface CategoryGroup {
  group: string;
  interests: string[];
}

export interface CategoriesResponse {
  categories: CategoryGroup[];
}

export interface ResourcesResponse {
  resources: Resource[];
  total: number;
}

export interface RecommendRequest {
  selected_interests: string[];
  limit?: number;
}

export interface RecommendationItem extends Resource {
  similarity: number;
  matched_terms: string[];
  explanation: string;
}

export interface RecommendResponse {
  recommendations: RecommendationItem[];
  fallback: boolean;
}
