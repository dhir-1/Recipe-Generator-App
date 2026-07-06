import { useState, useCallback } from 'react';
import { apiFetch } from '../utils/api';

/**
 * Custom hook to interact with the FastAPI backend.
 * Manages active recipe state, loading indicators, error boundaries, and selected cuisine.
 */
export function useRecipe() {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCuisine, setSelectedCuisine] = useState('ALL');

  /**
   * Fetches full recipe details using a specific Recipe ID from the backend.
   */
  const fetchRecipeById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch(`/recipes/${id}`);
      if (data) {
        setRecipe(data);
        return data;
      } else {
        throw new Error('Recipe details not found in the database.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches a list of recipes from the backend based on search queries, cuisine, and veg filters.
   */
  const fetchRecipes = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { q, cuisine, isVeg, limit = 20, offset = 0 } = params;
      const searchParams = new URLSearchParams();
      
      if (cuisine && cuisine !== 'ALL') {
        searchParams.append('cuisine', cuisine);
      }
      if (isVeg !== undefined && isVeg !== null && isVeg !== '') {
        searchParams.append('is_veg', isVeg);
      }

      let endpoint = '/recipes';
      if (q && q.trim()) {
        searchParams.append('q', q.trim());
        endpoint = '/recipes/search';
      } else {
        searchParams.append('limit', limit);
        searchParams.append('offset', offset);
      }

      const queryStr = searchParams.toString();
      const fullUrl = `${endpoint}${queryStr ? '?' + queryStr : ''}`;
      
      const data = await apiFetch(fullUrl);
      return Array.isArray(data) ? data : (data.results || data.recipes || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch recipes list.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches the distinct list of cuisines currently in the database.
   */
  const fetchCuisines = useCallback(async () => {
    try {
      const data = await apiFetch('/recipes/cuisines');
      if (Array.isArray(data)) {
        return data;
      }
      throw new Error('Cuisines list is invalid');
    } catch (err) {
      console.warn('Backend cuisines endpoint failed, using fallbacks:', err);
      // Return fallback cuisines if the endpoint fails
      return [
        'American', 'British', 'Canadian', 'Chinese', 'French', 'Indian', 
        'Italian', 'Japanese', 'Mexican', 'Spanish', 'Thai'
      ];
    }
  }, []);

  /**
   * Fetches a single random recipe ID from the backend database.
   */
  const fetchRandomRecipeId = useCallback(async () => {
    try {
      const data = await apiFetch('/recipes/random');
      return data?.id || null;
    } catch (err) {
      console.error('Failed to query random recipe ID:', err);
      return null;
    }
  }, []);

  return {
    recipe,
    loading,
    error,
    selectedCuisine,
    setSelectedCuisine,
    fetchRecipes,
    fetchCuisines,
    fetchRecipeById,
    fetchRandomRecipeId,
    setRecipe
  };
}
