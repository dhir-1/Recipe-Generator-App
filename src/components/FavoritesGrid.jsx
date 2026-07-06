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
      <div className="mx-auto max-w-2xl border-2 border-dashed border-ink/30 py-24 text-center bg-surface shadow-brut select-none mt-16 px-6">
        <div className="text-6xl mb-6">🍳</div>
        <p className="font-display text-xl font-semibold">Nothing in your kitchen yet.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Start deciding what to cook! Save recipes to see them stored here.
        </p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-14">
      {/* Title Header */}
      <div className="mb-8 flex items-end justify-between border-b-2 border-ink pb-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Your Saved Recipes 💖
        </h2>
        <p className="eyebrow text-muted-foreground">
          Total · {favorites.length} {favorites.length === 1 ? 'recipe' : 'recipes'}
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {favorites.map((recipe) => (
          <FavoriteCard
            key={recipe.idMeal}
            recipe={recipe}
            onView={onViewRecipe}
            onRemove={onRemoveFavorite}
          />
        ))}
      </div>
    </section>
  );
}
