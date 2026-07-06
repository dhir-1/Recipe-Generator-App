import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shuffle, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { apiFetch } from '../utils/api';
import RecipeCard from '../components/RecipeCard';

export default function Discover() {
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Likes state
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  // Filters state
  const [dietFilter, setDietFilter] = useState('all');
  const [selectedCuisine, setSelectedCuisine] = useState('any');
  const [cuisines, setCuisines] = useState([]);

  // Load distinct cuisines from database on mount
  useEffect(() => {
    async function loadCuisines() {
      try {
        const data = await apiFetch('/recipes/cuisines');
        if (Array.isArray(data)) {
          setCuisines(data);
        }
      } catch (err) {
        console.warn('Failed to load cuisines:', err);
        setCuisines(['Indian', 'Italian', 'Mexican', 'French', 'African', 'Japanese', 'Mediterranean', 'Thai']);
      }
    }
    loadCuisines();
  }, []);

  const loadRandomRecipe = async (currentDiet, currentCuisine) => {
    setLoading(true);
    setError('');
    try {
      const isVegParam = currentDiet === 'veg' ? 'true' : (currentDiet === 'non-veg' ? 'false' : '');
      const cuisineParam = currentCuisine === 'any' ? '' : currentCuisine;
      
      const seed = `discover_${Math.random()}`;
      let url = `/recipes/random?limit=1&seed=${seed}`;
      if (isVegParam) url += `&is_veg=${isVegParam}`;
      if (cuisineParam) url += `&cuisine=${encodeURIComponent(cuisineParam)}`;
      
      const data = await apiFetch(url, { requiresAuth: false });
      if (Array.isArray(data) && data.length > 0) {
        setRecipe(data[0]);
      } else {
        setRecipe(null);
        setError('No recipes found matching these filters. Try widening your constraints!');
      }
    } catch (err) {
      console.error('Failed to fetch random recipe:', err);
      setError(err.message || 'Failed to load a random recipe.');
    } finally {
      setLoading(false);
    }
  };

  // Load recipe initially and when filters change
  useEffect(() => {
    loadRandomRecipe(dietFilter, selectedCuisine);
  }, [dietFilter, selectedCuisine]);

  useEffect(() => {
    if (recipe) {
      setIsLiked(!!recipe.liked_by_current_user);
      setLikesCount(recipe.likes_count || 0);
    }
  }, [recipe]);

  const handleToggleLike = async () => {
    if (!recipe) return;
    try {
      if (!isLiked) {
        await apiFetch(`/recipes/${recipe.id}/like`, { method: 'POST' });
        setIsLiked(true);
        setLikesCount(prev => prev + 1);
      } else {
        await apiFetch(`/recipes/${recipe.id}/like`, { method: 'DELETE' });
        setIsLiked(false);
        setLikesCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.warn('Like action failed:', err);
    }
  };

  const adaptRecipe = (r) => {
    if (!r) return null;
    return {
      idMeal: r.id,
      strMeal: r.name,
      strMealThumb: r.image_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800',
      strArea: r.cuisine || 'Global',
      strCategory: r.category || 'Meal',
      strYoutube: r.youtube_url || '',
      strSource: r.source_url || '',
      strInstructions: r.instructions,
      likes_count: likesCount,
      submitting_user: r.submitting_user,
      ingredients: r.ingredients || [],
      is_veg: r.is_veg !== undefined ? r.is_veg : null,
      nutrition: r.nutrition || null,
      total_time: r.total_time || null,
      servings: r.servings || null,
    };
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      {/* Hero Header */}
      <div className="mb-8 border-b-2 border-ink pb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4 select-none">
        <div>
          <p className="eyebrow mb-2 text-tomato">Discover · Single Recipe Reveal</p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
            Let Fate <span className="text-tomato">Decide.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            Explore one recipe at a time. Change constraints below to direct your culinary journey.
          </p>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="mb-10 flex flex-wrap items-center gap-4 bg-surface border-2 border-ink p-4 shadow-[4px_4px_0_0_var(--ink)] select-none">
        {/* 3-State Diet Filter Segmented Control */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Diet Preference</span>
          <div className="flex border-2 border-ink bg-background text-[10px] font-black uppercase tracking-widest">
            <button
              type="button"
              onClick={() => setDietFilter('all')}
              className={`px-4 py-2 border-r-2 border-ink transition-colors cursor-pointer ${
                dietFilter === 'all' ? 'bg-tomato text-background font-black' : 'bg-surface text-foreground hover:bg-surface-muted'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setDietFilter('veg')}
              className={`px-4 py-2 border-r-2 border-ink transition-colors cursor-pointer ${
                dietFilter === 'veg' ? 'bg-olive text-background font-black' : 'bg-surface text-foreground hover:bg-surface-muted'
              }`}
            >
              Veg 🌱
            </button>
            <button
              type="button"
              onClick={() => setDietFilter('non-veg')}
              className={`px-4 py-2 transition-colors cursor-pointer ${
                dietFilter === 'non-veg' ? 'bg-ink text-background font-black' : 'bg-surface text-foreground hover:bg-surface-muted'
              }`}
            >
              Non-Veg 🍗
            </button>
          </div>
        </div>

        {/* Cuisine Selector */}
        <div className="flex flex-col gap-1.5 min-w-[150px]">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Cuisine Type</span>
          <select
            value={selectedCuisine}
            onChange={(e) => setSelectedCuisine(e.target.value)}
            className="border-2 border-ink bg-background px-3 py-2 text-xs font-bold uppercase tracking-widest text-foreground outline-none cursor-pointer"
          >
            <option value="any">Any Cuisine</option>
            {cuisines.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Next / Show me another button on the right */}
        <button
          onClick={() => loadRandomRecipe(dietFilter, selectedCuisine)}
          disabled={loading}
          className="md:ml-auto self-end border-2 border-ink bg-tomato text-background hover:bg-tomato/90 px-6 py-2.5 text-xs font-bold uppercase tracking-widest shadow-[4px_4px_0_0_var(--ink)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Shuffle className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
          Show Me Another 🎲
        </button>
      </div>

      {/* Main card display or state */}
      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center select-none border-2 border-ink bg-surface shadow-[4px_4px_0_0_var(--ink)] animate-pulse">
          <div className="text-center">
            <Loader2 className="size-10 text-tomato animate-spin mx-auto mb-4" />
            <div className="font-heading font-black text-sm uppercase tracking-widest">
              Selecting a random recipe... ⏳
            </div>
          </div>
        </div>
      ) : error ? (
        <div className="border-2 border-ink bg-tomato/10 text-tomato p-8 shadow-[4px_4px_0_0_var(--ink)] text-center select-none max-w-xl mx-auto">
          <AlertCircle className="size-12 mx-auto mb-4" />
          <h3 className="font-display font-black text-lg uppercase tracking-wider mb-2">
            No matches found
          </h3>
          <p className="text-xs uppercase tracking-wider font-semibold leading-relaxed mb-6">
            {error}
          </p>
          <button
            onClick={() => { setDietFilter('all'); setSelectedCuisine('any'); }}
            className="border-2 border-ink bg-surface px-6 py-2 text-xs font-bold uppercase tracking-widest text-foreground shadow-brut hover:-translate-y-0.5 cursor-pointer"
          >
            Reset Filters ✕
          </button>
        </div>
      ) : recipe ? (
        <div className="space-y-6">
          <RecipeCard
            recipe={adaptRecipe(recipe)}
            isFav={isLiked}
            onToggleFavorite={handleToggleLike}
            onTryAnother={() => loadRandomRecipe(dietFilter, selectedCuisine)}
          />
        </div>
      ) : (
        <div className="border-2 border-dashed border-ink/30 bg-surface/50 p-16 text-center select-none">
          <p className="font-display text-lg font-bold uppercase">No Recipe Loaded</p>
        </div>
      )}
    </div>
  );
}
