import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useRecipe } from '../hooks/useRecipe';
import { useAuth } from '../hooks/useAuth';
import { apiFetch } from '../utils/api';
import RecipeCard from '../components/RecipeCard';

export default function RecipeDetail() {
  const { recipeId } = useParams();
  const { isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();

  const { fetchRecipeById, loading, error } = useRecipe();
  const [detail, setDetail] = useState(null);
  
  // Likes state
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [likeError, setLikeError] = useState('');
  const [likeLoading, setLikeLoading] = useState(false);

  // Saved state
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  // Editing States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCuisine, setEditCuisine] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editIngredients, setEditIngredients] = useState('');
  const [editInstructions, setEditInstructions] = useState('');
  const [editIsVeg, setEditIsVeg] = useState(false);
  const [editTime, setEditTime] = useState(0);
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const handleStartEdit = () => {
    if (!detail) return;
    setEditName(detail.name || '');
    setEditCuisine(detail.cuisine || '');
    setEditCategory(detail.category || 'lunch');
    setEditIngredients((detail.ingredients || []).join('\n'));
    setEditInstructions(detail.instructions || '');
    setEditIsVeg(!!detail.is_veg);
    setEditTime(detail.total_time || 0);
    setEditImageUrl(detail.image_url || '');
    setEditError('');
    setIsEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError('');
    try {
      const ings = editIngredients.split('\n').map(x => x.trim()).filter(Boolean);
      await apiFetch(`/recipes/${recipeId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editName,
          cuisine: editCuisine,
          category: editCategory,
          ingredients: ings,
          instructions: editInstructions,
          is_veg: editIsVeg,
          total_time: parseInt(editTime, 10) || 0,
          image_url: editImageUrl,
        }),
      });
      
      const updatedData = await fetchRecipeById(recipeId);
      setDetail(updatedData);
      setIsEditing(false);
      alert('RECIPE UPDATED SUCCESSFULLY! 🎉');
    } catch (err) {
      setEditError(err.message || 'FAILED TO UPDATE RECIPE.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteRecipe = async () => {
    if (!window.confirm('💥 ARE YOU SURE YOU WANT TO PERMANENTLY DELETE THIS RECIPE? THIS CANNOT BE UNDONE.')) {
      return;
    }
    try {
      await apiFetch(`/recipes/${recipeId}`, {
        method: 'DELETE',
      });
      alert('RECIPE DELETED SUCCESSFULLY! 🗑️');
      navigate('/');
    } catch (err) {
      alert(`DELETE FAILED: ${err.message}`);
    }
  };

  useEffect(() => {
    async function loadDetail() {
      // Check limit for anonymous users
      if (!isAuthenticated) {
        const count = parseInt(localStorage.getItem('anon_actions_count') || '0', 10);
        if (count >= 15) {
          // Block load, let parent handle global modal
          return;
        } else {
          // Increment
          const nextCount = count + 1;
          localStorage.setItem('anon_actions_count', String(nextCount));
          window.dispatchEvent(new Event('anon-count-changed'));
        }
      }

      try {
        const data = await fetchRecipeById(recipeId);
        setDetail(data);
        if (data) {
          setLikesCount(data.likes_count || 0);
          setIsLiked(!!data.liked_by_current_user);
          setIsSaved(!!data.saved_by_current_user);
        }
      } catch (err) {
        console.error('Failed to load recipe details:', err);
      }
    }
    loadDetail();
    setLikeError('');
  }, [recipeId, fetchRecipeById, isAuthenticated]);

  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      // Redirect to sign in if not authenticated
      navigate('/signin');
      return;
    }

    const wasLiked = isLiked;
    const prevLikesCount = likesCount;

    // Optimistically update states immediately
    setIsLiked(!wasLiked);
    setLikesCount(prev => wasLiked ? Math.max(0, prev - 1) : prev + 1);
    setLikeError('');

    try {
      if (!wasLiked) {
        // Perform Like
        const response = await apiFetch(`/recipes/${recipeId}/like`, {
          method: 'POST'
        });
        if (response && response.likes_count !== undefined) {
          setLikesCount(response.likes_count);
        }
      } else {
        // Perform Unlike
        const response = await apiFetch(`/recipes/${recipeId}/like`, {
          method: 'DELETE'
        });
        if (response && response.likes_count !== undefined) {
          setLikesCount(response.likes_count);
        }
      }
    } catch (err) {
      console.warn('Like toggle action endpoint error:', err);
      if (err.message && err.message.toLowerCase().includes('already liked')) {
        setIsLiked(true);
      } else if (err.message && err.message.toLowerCase().includes('not liked yet')) {
        setIsLiked(false);
      } else {
        // Revert to backup values on general failure
        setIsLiked(wasLiked);
        setLikesCount(prevLikesCount);
        setLikeError(err.message || 'Action rejected by server');
      }
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }

    const wasSaved = isSaved;

    // Optimistically update
    setIsSaved(!wasSaved);
    setSaveError('');

    try {
      if (!wasSaved) {
        await apiFetch(`/recipes/${recipeId}/save`, {
          method: 'POST'
        });
      } else {
        await apiFetch(`/recipes/${recipeId}/save`, {
          method: 'DELETE'
        });
      }
    } catch (err) {
      console.warn('Save toggle action error:', err);
      setIsSaved(wasSaved);
      setSaveError(err.message || 'Action rejected by server');
    }
  };

  if (loading && !detail) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center select-none">
        <div className="font-heading font-black text-xl uppercase tracking-widest animate-pulse border-2 border-ink p-4 bg-surface shadow-brut">
          Loading Recipe Details... ⏳
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-xl text-center py-20 px-6 select-none animate-[fade-in_0.4s_ease-out]">
        <div className="border-2 border-ink bg-surface p-8 shadow-brut">
          <p className="text-5xl mb-4">💥</p>
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-foreground">
            RECIPE NOT FOUND
          </h2>
          <p className="mt-4 text-sm text-muted-foreground border border-ink/10 bg-background p-3">
            {error || "We couldn't retrieve the recipe metadata from the database server."}
          </p>
          <Link
            to="/"
            className="mt-6 inline-block border-2 border-ink bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-widest text-background transition-transform hover:-translate-y-0.5"
          >
            Go back to Feed
          </Link>
        </div>
      </div>
    );
  }

  // Translate API Response details format to bridge with RecipeCard properties
  const adaptRecipe = (r) => {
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
      ingredients: r.ingredients,
      is_veg: r.is_veg !== undefined ? r.is_veg : null,
      nutrition: r.nutrition || null,
      total_time: r.total_time || null,
      servings: r.servings || null,
    };
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      {/* Return Navigation Back */}
      <div className="mb-6 select-none animate-[fade-in_0.4s_ease-out]">
        <Link 
          to="/" 
          className="eyebrow text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to Feed
        </Link>
      </div>

      {likeError && (
        <div className="bg-tomato text-white border-2 border-ink p-3 mb-6 font-bold uppercase tracking-wider text-xs shadow-brut-sm select-none">
          💥 Like Action Error: {likeError}
        </div>
      )}

      {saveError && (
        <div className="bg-tomato text-white border-2 border-ink p-3 mb-6 font-bold uppercase tracking-wider text-xs shadow-brut-sm select-none">
          💥 Save Action Error: {saveError}
        </div>
      )}

      {!isAuthenticated && (
        <div className="bg-surface-muted/50 border-2 border-dashed border-ink/20 p-4 mb-6 text-xs md:text-sm font-semibold text-muted-foreground select-none flex items-center justify-between">
          <span>Sign in to save/like recipes to your account database.</span>
          <Link to="/signin" className="border-2 border-ink bg-surface px-3 py-1 font-bold text-foreground hover:bg-surface-muted">
            SIGN IN
          </Link>
        </div>
      )}

      {/* Author Edit/Delete Controls */}
      {isAuthenticated && currentUser && detail && String(detail.submitting_user?.id) === String(currentUser.id) && !isEditing && (
        <div className="mb-6 border-2 border-ink bg-surface p-4 shadow-[4px_4px_0_0_var(--ink)] flex items-center justify-between select-none animate-[fade-in_0.4s_ease-out]">
          <span className="font-display text-sm font-black uppercase tracking-wider text-tomato flex items-center gap-1.5">
            👑 YOUR SUBMISSION
          </span>
          <div className="flex gap-3">
            <button
              onClick={handleStartEdit}
              className="border-2 border-ink bg-surface hover:bg-surface-muted px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Edit Recipe ✏️
            </button>
            <button
              onClick={handleDeleteRecipe}
              className="border-2 border-ink bg-tomato text-background hover:bg-tomato/80 px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[2px_2px_0_0_var(--ink)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Delete Recipe 🗑️
            </button>
          </div>
        </div>
      )}

      {/* Main recipe detailed render sheet or Edit Form */}
      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="border-4 border-ink bg-surface p-6 md:p-8 shadow-[8px_8px_0_0_var(--ink)] max-w-3xl mx-auto space-y-6 animate-[fade-in_0.4s_ease-out]">
          <div className="border-b-2 border-ink pb-3 mb-6 select-none flex items-center justify-between">
            <h2 className="font-display text-2xl font-black uppercase tracking-wider">
              EDIT RECIPE METADATA ✏️
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-tomato"
            >
              Cancel ✕
            </button>
          </div>

          {editError && (
            <div className="bg-tomato text-white border-2 border-ink p-3 font-bold uppercase tracking-wider text-xs shadow-brut-sm select-none">
              💥 Error: {editError}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <label className="block">
              <span className="eyebrow mb-2 block">Recipe Name</span>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Delicious Pancakes"
                className="brut-input w-full"
              />
            </label>

            <label className="block">
              <span className="eyebrow mb-2 block">Cuisine</span>
              <input
                type="text"
                required
                value={editCuisine}
                onChange={(e) => setEditCuisine(e.target.value)}
                placeholder="French"
                className="brut-input w-full"
              />
            </label>

            <label className="block">
              <span className="eyebrow mb-2 block">Category</span>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="brut-input w-full bg-background font-semibold"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
              </select>
            </label>

            <label className="block">
              <span className="eyebrow mb-2 block">Total Cooking Time (minutes)</span>
              <input
                type="number"
                min="0"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                placeholder="30"
                className="brut-input w-full"
              />
            </label>
          </div>

          <label className="block">
            <span className="eyebrow mb-2 block">Image URL</span>
            <input
              type="text"
              value={editImageUrl}
              onChange={(e) => setEditImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="brut-input w-full"
            />
          </label>

          <label className="block">
            <span className="eyebrow mb-2 block">Ingredients (one per line)</span>
            <textarea
              required
              rows="6"
              value={editIngredients}
              onChange={(e) => setEditIngredients(e.target.value)}
              placeholder="1 cup flour&#10;2 eggs&#10;1/2 cup milk"
              className="w-full border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
            />
          </label>

          <label className="block">
            <span className="eyebrow mb-2 block">Instructions / Steps</span>
            <textarea
              required
              rows="6"
              value={editInstructions}
              onChange={(e) => setEditInstructions(e.target.value)}
              placeholder="Mix ingredients, cook on griddle, serve."
              className="w-full border-2 border-ink bg-background p-2.5 text-sm font-semibold focus:outline-none focus:ring-0"
            />
          </label>

          <div className="flex items-center gap-3 select-none">
            <input
              type="checkbox"
              id="editIsVeg"
              checked={editIsVeg}
              onChange={(e) => setEditIsVeg(e.target.checked)}
              className="size-5 rounded-none border-2 border-ink text-tomato focus:ring-0 focus:ring-offset-0 cursor-pointer accent-tomato"
            />
            <label htmlFor="editIsVeg" className="font-heading font-black text-xs uppercase tracking-wider cursor-pointer">
              This Recipe is Vegetarian 🌱
            </label>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={editLoading}
              className="flex-grow border-2 border-ink bg-tomato py-3 font-display text-xs font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)] disabled:opacity-50"
            >
              {editLoading ? 'SAVING CHANGES... ⏳' : 'Save Changes 💾'}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="border-2 border-ink bg-surface py-3 px-6 font-display text-xs font-semibold uppercase tracking-widest text-foreground shadow-[4px_4px_0_0_var(--ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <RecipeCard
          recipe={adaptRecipe(detail)}
          isFav={isLiked}
          onToggleFavorite={handleToggleLike}
          isSaved={isSaved}
          onToggleSave={handleToggleSave}
          onTryAnother={() => navigate('/')}
        />
      )}
    </div>
  );
}
