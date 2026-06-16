import React, { useState, useEffect } from 'react';
import IngredientList from './IngredientList';
import StepsList from './StepsList';
import { parseIngredients, parseInstructions, formatYoutubeUrl } from '../utils/recipeHelpers';

/**
 * RecipeCard component showing complete recipe information, ingredients checklist, and steps.
 * Runs a CSS flip animation whenever the recipe ID changes.
 * @param {Object} props
 * @param {Object} props.recipe - The meal details object from the API
 * @param {boolean} props.isFav - Boolean flag representing if the recipe is favorited
 * @param {Function} props.onToggleFavorite - Callback to add/remove recipe from favorites
 * @param {Function} props.onTryAnother - Callback to fetch a new recipe matching filters
 */
export default function RecipeCard({ recipe, isFav, onToggleFavorite, onTryAnother }) {
  const [imageLoaded, setImageLoaded] = useState(false);

  const {
    idMeal,
    strMeal,
    strMealThumb,
    strArea,
    strCategory,
    strYoutube,
    strSource,
    strInstructions,
  } = recipe;

  // Reset image loader state when recipe changes
  useEffect(() => {
    setImageLoaded(false);
  }, [idMeal]);

  const ingredients = parseIngredients(recipe);
  const steps = parseInstructions(strInstructions);
  const ytUrls = formatYoutubeUrl(strYoutube);

  return (
    <article
      key={idMeal}
      className="max-w-6xl mx-auto px-4 py-8 animate-flip-card"
    >
      {/* Top Section: Title & Media */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8 items-start">
        
        {/* Left Column: Title, Badges, CTAs (7 cols on large screens) */}
        <div className="lg:col-span-7 flex flex-col justify-center select-none">
          {/* Tags / Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            {strArea && (
              <span className="bg-brutal-blue text-white border-2 border-black px-3 py-1 text-xs font-black tracking-widest uppercase shadow-[2px_2px_0px_0px_#000000]">
                {strArea} CUISINE
              </span>
            )}
            {strCategory && (
              <span className="bg-brutal-green text-black border-2 border-black px-3 py-1 text-xs font-black tracking-widest uppercase shadow-[2px_2px_0px_0px_#000000]">
                {strCategory}
              </span>
            )}
          </div>

          {/* Recipe Name */}
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-black leading-none mb-6">
            {strMeal}
          </h2>

          {/* Action Row 1: Primary Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <button
              onClick={() => onToggleFavorite(recipe)}
              className={`flex-1 py-3 px-6 text-center font-black uppercase tracking-widest text-sm border-2 border-black transition-all duration-100 ${
                isFav
                  ? 'bg-brutal-red text-white shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-hover active:translate-x-[3px] active:translate-y-[3px] active:shadow-none'
                  : 'bg-white text-black shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-hover active:translate-x-[3px] active:translate-y-[3px] active:shadow-none'
              }`}
            >
              {isFav ? '❤️ REMOVE FAVORITE' : '🤍 ADD TO FAVORITES'}
            </button>
            
            <button
              onClick={onTryAnother}
              className="flex-1 py-3 px-6 bg-brutal-yellow text-black font-black uppercase tracking-widest text-sm border-2 border-black transition-all duration-100 shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-hover active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              TRY ANOTHER 🍳
            </button>
          </div>

          {/* Action Row 2: Secondary External Links */}
          <div className="flex flex-wrap gap-3">
            {strYoutube && (
              <a
                href={ytUrls.watch}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[150px] py-2.5 px-4 bg-brutal-red text-white border-2 border-black font-black uppercase tracking-widest text-xs text-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                WATCH VIDEO 📺
              </a>
            )}
            
            {strSource && (
              <a
                href={strSource}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[150px] py-2.5 px-4 bg-white text-black border-2 border-black font-black uppercase tracking-widest text-xs text-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                SOURCE LINK 🔗
              </a>
            )}
          </div>
        </div>

        {/* Right Column: Image with -1deg rotation and shadow (5 cols on large screens) */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-md relative select-none">
            {/* Tilted frame container */}
            <div className="border-4 border-black bg-white shadow-brutal overflow-hidden rotate-[-1.5deg] aspect-square relative">
              {/* Skeleton loading block */}
              {!imageLoaded && (
                <div className="absolute inset-0 bg-neutral-200 animate-pulse flex flex-col items-center justify-center font-black text-black">
                  <span className="text-4xl mb-2 animate-bounce">🥘</span>
                  GETTING PHOTO...
                </div>
              )}
              <img
                src={strMealThumb}
                alt={strMeal}
                onLoad={() => setImageLoaded(true)}
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Section: Ingredients + Preparation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Ingredients Checklist */}
        <div className="lg:col-span-5">
          <IngredientList ingredients={ingredients} />
        </div>
        
        {/* Step-by-step Instructions */}
        <div className="lg:col-span-7">
          <StepsList steps={steps} />
        </div>
      </div>
    </article>
  );
}
