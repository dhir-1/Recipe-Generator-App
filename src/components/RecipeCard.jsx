import React, { useState, useEffect } from 'react';
import { Clock, Users, Heart, Bookmark } from 'lucide-react';
import VegIndicator from './VegIndicator';
import { parseIngredients, parseInstructions, formatYoutubeUrl } from '../utils/recipeHelpers';

const Youtube = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9 10 15" fill="currentColor" />
  </svg>
);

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
 * Get Prep Time, Servings, and Diet type — uses real total_time if available.
 */
const getMeta = (meal) => {
  const totalTime = meal.total_time;
  const timeDisplay = totalTime && totalTime > 0 ? `${totalTime} mins` : 'N/A';
  const num = parseInt(meal.idMeal) || 123;
  return {
    time: timeDisplay,
    servings: meal.servings || (num % 4) + 2,
    diet: isVegMeal(meal) ? 'veg' : 'nonveg',
  };
};

/**
 * Get real nutrition data from the recipe object, or null if not available.
 */
const getNutrition = (meal) => {
  const n = meal.nutrition;
  if (!n) return null;
  if (n.low_confidence) return null;
  // Normalize key formats: DB seed data uses protein/carbs/fat,
  // user-submitted recipes use protein_g/carbs_g/fat_g
  const protein = n.protein ?? n.protein_g ?? 0;
  const carbs = n.carbs ?? n.carbs_g ?? 0;
  const fat = n.fat ?? n.fat_g ?? 0;
  const calories = n.calories ?? 0;
  // Check for the old placeholder values that were seeded before the fix
  if (calories === 250 && protein === 10 && carbs === 30 && fat === 8) return null;
  if (calories === 0 && protein === 0 && carbs === 0 && fat === 0) return null;
  return { calories, protein, carbs, fat };
};

/**
 * RecipeCard component showing complete recipe information in a premium split layout.
 * @param {Object} props
 * @param {Object} props.recipe - The meal details object from the API
 * @param {boolean} props.isFav - Boolean flag representing if the recipe is favorited
 * @param {Function} props.onToggleFavorite - Callback to add/remove recipe from favorites
 * @param {Function} props.onTryAnother - Callback to fetch a new recipe matching filters
 */
export default function RecipeCard({ recipe, isFav, onToggleFavorite, isSaved, onToggleSave, onTryAnother }) {
  const [checkedIngredients, setCheckedIngredients] = useState({});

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

  // Reset checked state when ingredients change
  useEffect(() => {
    setCheckedIngredients({});
  }, [idMeal]);

  const ingredients = parseIngredients(recipe);
  const steps = parseInstructions(strInstructions);
  const ytUrls = formatYoutubeUrl(strYoutube);
  const meta = getMeta(recipe);
  const nutrition = getNutrition(recipe);

  const toggleIngredient = (idx) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <article className="animate-[fade-in_0.4s_ease-out]">
      {/* Breadcrumb */}
      <div className="border-b border-ink/10 bg-surface-muted/30 py-3 mb-8 select-none">
        <p className="eyebrow text-muted-foreground">
          <span>Feed</span>
          <span className="mx-2 opacity-40">/</span>
          <span>{strArea || "Global"}</span>
          <span className="mx-2 opacity-40">/</span>
          <span className="text-foreground">{strCategory || "Recipe"}</span>
        </p>
      </div>

      {/* Main Grid: Info & Media */}
      <div className="grid gap-12 lg:grid-cols-12 mb-16">
        {/* Left Column: Image & Stats (7 columns) */}
        <div className="lg:col-span-7">
          {/* Card Container */}
          <div className="brut-card overflow-hidden p-0 relative shadow-brut-lg select-none bg-surface-muted">
            <img
              src={strMealThumb || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800'}
              alt={strMeal}
              className="aspect-[4/3] md:aspect-[16/10] w-full object-cover"
              loading="lazy"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800';
              }}
            />
          </div>

          {/* Stats Bar */}
          <div className="mt-6 grid grid-cols-3 border-2 border-ink bg-surface shadow-brut-md select-none">
            <div className="border-r-2 border-ink p-4">
              <p className="eyebrow text-muted-foreground">Prep Time</p>
              <p className="mt-1 flex items-center gap-2 font-display text-base md:text-lg font-semibold">
                <Clock className="size-4 text-ink" /> {meta.time}
              </p>
            </div>
            <div className="border-r-2 border-ink p-4">
              <p className="eyebrow text-muted-foreground">Serves</p>
              <p className="mt-1 flex items-center gap-2 font-display text-base md:text-lg font-semibold">
                <Users className="size-4 text-ink" /> {meta.servings} people
              </p>
            </div>
            <div className="p-4 flex flex-col justify-start">
              <p className="eyebrow text-muted-foreground">Diet</p>
              <div className="mt-1">
                <VegIndicator type={meta.diet} showLabel />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Title & Actions (5 columns) */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            {/* Badges */}
            <div className="mb-4 flex flex-wrap gap-2 select-none">
              {strArea && (
                <span className="border-2 border-ink bg-background px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-foreground">
                  {strArea}
                </span>
              )}
              {strCategory && (
                <span className="border-2 border-ink bg-background px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-foreground">
                  {strCategory}
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl text-foreground">
              {strMeal}
            </h1>

            {/* Author Block */}
            <div className="mt-6 flex items-center gap-4 border-2 border-ink bg-surface p-4 shadow-brut select-none">
              {recipe.submitting_user ? (
                <>
                  <div className="grid size-11 place-items-center rounded-full border-2 border-ink bg-olive text-xs font-bold uppercase text-background overflow-hidden">
                    {recipe.submitting_user.profile_picture_url ? (
                      <img src={recipe.submitting_user.profile_picture_url} className="w-full h-full object-cover" alt={recipe.submitting_user.username} />
                    ) : (
                      recipe.submitting_user.username.slice(0, 2)
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-foreground">{recipe.submitting_user.username}</p>
                    <p className="text-xs text-muted-foreground">User ID: #{recipe.submitting_user.id}</p>
                  </div>
                  <span className="border-2 border-ink bg-olive px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-background">
                    Member
                  </span>
                </>
              ) : (
                <>
                  <span className="grid size-11 place-items-center rounded-full border-2 border-ink bg-tomato text-xs font-bold uppercase text-background">
                    MB
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-foreground">TheMealDB Kitchen</p>
                    <p className="text-xs text-muted-foreground">@themealdb</p>
                  </div>
                  <span className="border-2 border-ink bg-ink px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-background">
                    Official
                  </span>
                </>
              )}
            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-3 select-none">
              <button
                onClick={() => onToggleFavorite(recipe)}
                className={`inline-flex flex-1 items-center justify-center gap-2 border-2 border-ink px-4 py-3 text-xs font-bold uppercase tracking-widest cursor-pointer transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 ${
                  isFav
                    ? 'bg-tomato text-background shadow-brut'
                    : 'bg-surface text-foreground shadow-brut'
                }`}
              >
                <Heart className={`size-4 ${isFav ? 'fill-current' : ''}`} />
                {isFav ? 'Liked!' : 'Like'} ({recipe.likes_count || 0})
              </button>

              <button
                onClick={() => onToggleSave && onToggleSave(recipe)}
                className={`inline-flex flex-1 items-center justify-center gap-2 border-2 border-ink px-4 py-3 text-xs font-bold uppercase tracking-widest cursor-pointer transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 ${
                  isSaved
                    ? 'bg-brutal-green text-black shadow-brut'
                    : 'bg-surface text-foreground shadow-brut'
                }`}
              >
                <Bookmark className={`size-4 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved!' : 'Save'}
              </button>

              {strYoutube && (
                <a
                  href={ytUrls.watch}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-12 place-items-center border-2 border-ink bg-surface text-tomato hover:bg-surface-muted hover:shadow-brut-sm active:shadow-none transition-all"
                  title="Watch Video on YouTube"
                >
                  <Youtube className="size-5" />
                </a>
              )}
            </div>
          </div>

          {/* Nutrition Block */}
          <div className="mt-8 select-none">
            <h3 className="eyebrow border-b border-ink/10 pb-2">Nutrition per serving (Est.)</h3>
            {nutrition ? (
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  ["Cals", nutrition.calories],
                  ["Protein", `${nutrition.protein}g`],
                  ["Carbs", `${nutrition.carbs}g`],
                  ["Fat", `${nutrition.fat}g`],
                ].map(([label, value]) => (
                  <div key={label} className="border-2 border-ink bg-background p-2 text-center shadow-brut-sm">
                    <p className="eyebrow text-[9px] text-muted-foreground">{label}</p>
                    <p className="mt-1 font-display text-sm md:text-base font-semibold text-foreground">{value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 border-2 border-dashed border-ink/20 bg-surface-muted/30 p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Nutrition estimate unavailable for this recipe</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Ingredients & Method Checklist Grid */}
      <div className="grid gap-16 lg:grid-cols-12 border-t-2 border-ink/10 pt-12">
        {/* Ingredients (5 Columns) */}
        <div className="lg:col-span-5 select-none">
          <h2 className="eyebrow text-tomato">Ingredients</h2>
          <p className="mt-1 font-display text-2xl font-semibold tracking-tight">What you need</p>
          <ul className="mt-6 space-y-3">
            {ingredients.map((ing, idx) => {
              const isChecked = !!checkedIngredients[idx];
              return (
                <li
                  key={idx}
                  onClick={() => toggleIngredient(idx)}
                  className="flex items-center gap-3 cursor-pointer group pb-2 border-b border-ink/10"
                >
                  {/* Custom Brutalist Checkbox */}
                  <div
                    className={`w-5 h-5 border-2 border-ink flex items-center justify-center flex-shrink-0 transition-all ${
                      isChecked ? 'bg-olive' : 'bg-background'
                    }`}
                  >
                    {isChecked && (
                      <svg className="w-3.5 h-3.5 text-white stroke-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-sm font-semibold transition-all ${isChecked ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {ing.name}
                  </span>
                  <span className="ml-auto font-mono text-xs text-muted-foreground">
                    {ing.measure || 'to taste'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Preparation Steps (7 Columns) */}
        <div className="lg:col-span-7">
          <h2 className="eyebrow text-tomato">Method</h2>
          <p className="mt-1 font-display text-2xl font-semibold tracking-tight">Step by step</p>
          <ol className="mt-6 space-y-6">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="font-display text-3xl md:text-4xl font-semibold leading-none text-tomato/30 select-none">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="pt-0.5 text-sm md:text-base leading-relaxed text-foreground">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}
