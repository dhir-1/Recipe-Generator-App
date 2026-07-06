import React from 'react';
import { Heart } from 'lucide-react';
import VegIndicator from './VegIndicator';

/**
 * Heuristic helper to check if a recipe is Vegetarian.
 */
const isVegMeal = (meal) => {
  if (meal.is_veg !== undefined && meal.is_veg !== null) {
    return meal.is_veg;
  }
  const category = (meal.strCategory || '').toLowerCase();
  const tags = (meal.strTags || '').toLowerCase();
  const title = (meal.strMeal || '').toLowerCase();
  
  if (category.includes('veg') || category.includes('vegan')) return true;
  if (tags.includes('veg') || tags.includes('vegan')) return true;
  if (title.includes('vegetarian') || title.includes('vegan') || title.includes('veg ')) return true;
  
  const vegKeywords = ['paneer', 'tofu', 'dal ', 'lentil', 'rice', 'salad', 'soup', 'chickpea', 'spinach', 'cheese'];
  return vegKeywords.some(keyword => title.includes(keyword));
};

/**
 * FavoriteCard component rendering a preview of a saved recipe, styled like Lovable's recipe-card.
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
      className="brut-card brut-card-hover group flex flex-col justify-between h-full relative cursor-pointer overflow-hidden select-none bg-surface"
    >
      {/* Remove Button */}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation(); // Stop click propagation so we don't open the recipe details
            onRemove(idMeal);
          }}
          className="absolute right-3 top-3 z-10 grid size-8 place-items-center border-2 border-ink bg-surface text-tomato shadow-brut-sm hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-brut active:translate-x-0 active:translate-y-0 active:shadow-brut-sm transition-all"
          title="Remove from Favorites"
        >
          <Heart className="size-4 fill-tomato text-tomato" />
        </button>
      )}

      <div>
        {/* Recipe Thumbnail */}
        <div className="relative aspect-[4/3] overflow-hidden border-b-2 border-ink bg-surface-muted">
          <img
            src={strMealThumb || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800'}
            alt={strMeal}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-102"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800';
            }}
          />
          <div className="absolute left-3 top-3 flex items-center gap-1 border-2 border-ink bg-background px-2 py-1 select-none">
            <VegIndicator type={isVegMeal(recipe) ? 'veg' : 'nonveg'} />
          </div>
        </div>

        {/* Recipe Info */}
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="eyebrow text-tomato">{strArea || 'Global'}</span>
            <span className="eyebrow text-muted-foreground">{strCategory || 'Meal'}</span>
          </div>
          <h3 className="mb-4 font-display text-xl font-semibold leading-tight tracking-tight group-hover:text-tomato text-foreground">
            {strMeal}
          </h3>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-5 pt-0">
        <div className="flex items-center justify-between border-t border-ink/10 pt-4">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full border border-ink bg-tomato text-[9px] font-bold uppercase text-background">
              MB
            </span>
            <span className="text-xs font-medium text-foreground">@themealdb</span>
          </div>
          <span className="text-xs font-semibold text-muted-foreground group-hover:text-tomato transition-colors">
            View Recipe →
          </span>
        </div>
      </div>
    </div>
  );
}
