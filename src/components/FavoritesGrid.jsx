import React from 'react';
import FavoriteCard from './FavoriteCard';

/**
 * FavoritesGrid component displaying a collection of favorited recipe cards.
 * @param {Object} props
 * @param {Array} props.favorites - List of favorited recipe objects
 * @param {Function} props.onViewRecipe - Callback to view a recipe's details
 * @param {Function} props.onRemoveFavorite - Callback to remove a recipe from favorites
 */
export default function FavoritesGrid({ favorites, onViewRecipe, onRemoveFavorite }) {
  if (!favorites || favorites.length === 0) {
    return (
      <div className="flex items-center justify-center p-12 min-h-[400px] select-none">
        <div className="bg-white border-4 border-black p-12 rounded-none shadow-brutal text-center max-w-lg w-full">
          <div className="text-6xl mb-6">
            🍳
          </div>
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-black mb-4">
            NO FAVORITES YET!
          </h2>
          <p className="text-black font-semibold border-2 border-black bg-brutal-white p-4 leading-relaxed">
            Start cooking! Find delicious recipes and hit that favorite button to save them here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between border-b-4 border-black pb-4 mb-8">
        <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-black">
          YOUR SAVED RECIPES 💖
        </h2>
        <span className="bg-brutal-yellow font-black border-2 border-black px-3 py-1 text-sm shadow-[2px_2px_0px_0px_#000]">
          TOTAL: {favorites.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-16">
        {favorites.map((recipe) => (
          <div key={recipe.idMeal} className="h-full">
            <FavoriteCard
              recipe={recipe}
              onView={onViewRecipe}
              onRemove={onRemoveFavorite}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
