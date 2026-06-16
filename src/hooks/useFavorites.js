import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook to manage favorited recipes.
 * Automatically synchronizes with local storage.
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('recipe_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      console.error('Failed to load favorites from localStorage:', err);
      return [];
    }
  });

  // Synchronize state with localStorage whenever favorites change
  useEffect(() => {
    try {
      localStorage.setItem('recipe_favorites', JSON.stringify(favorites));
    } catch (err) {
      console.error('Failed to save favorites to localStorage:', err);
    }
  }, [favorites]);

  /**
   * Adds a recipe to the favorites array if it doesn't already exist.
   * @param {Object} recipe - The recipe to add
   */
  const addFavorite = useCallback((recipe) => {
    if (!recipe || !recipe.idMeal) return false;
    let added = false;
    setFavorites((prev) => {
      if (prev.some((item) => item.idMeal === recipe.idMeal)) {
        return prev;
      }
      added = true;
      return [...prev, recipe];
    });
    return added;
  }, []);

  /**
   * Removes a recipe from favorites by its ID.
   * @param {string} id - The meal ID to remove
   */
  const removeFavorite = useCallback((id) => {
    if (!id) return false;
    let removed = false;
    setFavorites((prev) => {
      const exists = prev.some((item) => item.idMeal === id);
      if (!exists) return prev;
      removed = true;
      return prev.filter((item) => item.idMeal !== id);
    });
    return removed;
  }, []);

  /**
   * Checks if a recipe with a given ID is favorited.
   * @param {string} id - The meal ID to check
   * @returns {boolean}
   */
  const isFavorite = useCallback((id) => {
    if (!id) return false;
    return favorites.some((item) => item.idMeal === id);
  }, [favorites]);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
  };
}
