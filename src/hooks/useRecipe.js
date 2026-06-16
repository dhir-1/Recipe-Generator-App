import { useState, useCallback } from 'react';

/**
 * Custom hook to interact with TheMealDB API.
 * Manages active recipe state, loading indicators, error boundaries, and selected cuisine.
 */
export function useRecipe() {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCuisine, setSelectedCuisine] = useState('ALL');

  /**
   * Fetches full recipe details using a specific Meal ID.
   */
  const fetchRecipeById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
      if (!response.ok) {
        throw new Error('Failed to connect to the recipe server.');
      }
      const data = await response.json();
      if (data.meals && data.meals.length > 0) {
        setRecipe(data.meals[0]);
      } else {
        throw new Error('Recipe details not found in the database.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches a completely random recipe from the API.
   */
  const fetchRandomRecipe = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
      if (!response.ok) {
        throw new Error('Failed to fetch a random recipe.');
      }
      const data = await response.json();
      if (data.meals && data.meals.length > 0) {
        setRecipe(data.meals[0]);
      } else {
        throw new Error('Could not find a random recipe.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetches meals under a specific cuisine filter, selects a random meal,
   * and subsequently fetches its complete recipe details.
   */
  const fetchByCuisine = useCallback(async (cuisine) => {
    if (cuisine === 'ALL') {
      return fetchRandomRecipe();
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${cuisine}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch recipes for cuisine: ${cuisine}`);
      }
      const data = await response.json();
      if (data.meals && data.meals.length > 0) {
        const meals = data.meals;
        // Select a random meal from the returned collection
        const randomIndex = Math.floor(Math.random() * meals.length);
        const randomMeal = meals[randomIndex];
        
        // Fetch the detailed recipe using the selected meal's ID
        const detailResponse = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${randomMeal.idMeal}`);
        if (!detailResponse.ok) {
          throw new Error('Failed to fetch details for the selected recipe.');
        }
        const detailData = await detailResponse.json();
        if (detailData.meals && detailData.meals.length > 0) {
          setRecipe(detailData.meals[0]);
        } else {
          throw new Error('Failed to load recipe details.');
        }
      } else {
        throw new Error(`No recipes available for cuisine: ${cuisine}`);
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, [fetchRandomRecipe]);

  return {
    recipe,
    loading,
    error,
    selectedCuisine,
    setSelectedCuisine,
    fetchRandomRecipe,
    fetchByCuisine,
    fetchRecipeById,
    setRecipe
  };
}
