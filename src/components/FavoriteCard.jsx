import React from 'react';

/**
 * FavoriteCard component rendering a preview of a saved recipe.
 * @param {Object} props
 * @param {Object} props.recipe - The favorited meal object
 * @param {Function} props.onView - Callback when card is clicked to load details
 * @param {Function} props.onRemove - Callback when the recipe is unfavorited
 */
export default function FavoriteCard({ recipe, onView, onRemove }) {
  const { idMeal, strMeal, strMealThumb, strArea, strCategory } = recipe;

  return (
    <div
      onClick={() => onView(recipe)}
      className="bg-white border-2 border-black rounded-none shadow-brutal p-4 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-hover active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all duration-100 cursor-pointer flex flex-col justify-between h-full relative select-none group"
    >
      {/* Remove Button */}
      <button
        onClick={(e) => {
          e.stopPropagation(); // Stop click propagation so we don't open the recipe
          onRemove(idMeal);
        }}
        className="absolute -top-3 -right-3 bg-brutal-red text-black border-2 border-black w-8 h-8 flex items-center justify-center font-black rounded-none transition-all shadow-[2px_2px_0px_0px_#000000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        title="Remove from Favorites"
      >
        ❌
      </button>

      <div>
        {/* Recipe Thumbnail */}
        <div className="border-2 border-black overflow-hidden relative">
          <img
            src={strMealThumb}
            alt={strMeal}
            loading="lazy"
            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Recipe Info */}
        <h3 className="text-lg font-black uppercase text-black mt-3 line-clamp-2 leading-tight">
          {strMeal}
        </h3>
      </div>

      {/* Badges container */}
      <div className="flex flex-wrap gap-2 mt-4">
        {strArea && (
          <span className="bg-brutal-blue text-white border border-black px-2 py-0.5 text-xs font-bold tracking-wider uppercase">
            {strArea}
          </span>
        )}
        {strCategory && (
          <span className="bg-brutal-green text-black border border-black px-2 py-0.5 text-xs font-bold tracking-wider uppercase">
            {strCategory}
          </span>
        )}
      </div>
    </div>
  );
}
