import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { useRecipe } from './hooks/useRecipe';
import { apiFetch } from './utils/api';
import Profile from './pages/Profile';
import SubmitRecipe from './pages/SubmitRecipe';
import Followers from './pages/Followers';
import FavoriteCard from './components/FavoriteCard';
import RecipeDetail from './pages/RecipeDetail';
import PlanMyWeek from './pages/PlanMyWeek';
import Discover from './pages/Discover';
import SettingsPage from './pages/Settings';
import People from './pages/People';

/**
 * AppContent orchestrates route views, state sync, dynamic titles, and custom notifications.
 */
const formatStat = (num) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num;
};


function AppContent() {
  const { currentUser } = useAuth();
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const [anonCount, setAnonCount] = useState(() => {
    return parseInt(localStorage.getItem('anon_actions_count') || '0', 10);
  });

  const [stats, setStats] = useState({ total_users: 12400, total_recipes: 3100 });

  // Sync count on custom event
  useEffect(() => {
    const handleCountChange = () => {
      setAnonCount(parseInt(localStorage.getItem('anon_actions_count') || '0', 10));
    };
    window.addEventListener('anon-count-changed', handleCountChange);
    return () => {
      window.removeEventListener('anon-count-changed', handleCountChange);
    };
  }, []);

  // Fetch real counts from /stats endpoint on mount
  useEffect(() => {
    async function loadStats() {
      try {
        const res = await apiFetch('/stats');
        if (res && res.total_users !== undefined) {
          setStats(res);
        }
      } catch (err) {
        console.warn('Failed to load stats:', err);
      }
    }
    loadStats();
  }, []);

  const {
    loading,
    error,
    selectedCuisine,
    setSelectedCuisine,
    fetchRecipes,
    fetchRandomRecipeId,
  } = useRecipe();
  const [recipes, setRecipes] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [dietFilter, setDietFilter] = useState('all');
  const [searchVal, setSearchVal] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Increment anonymous view/search counter on query change
  useEffect(() => {
    if (!currentUser && searchQuery && searchQuery.trim() !== '') {
      const count = parseInt(localStorage.getItem('anon_actions_count') || '0', 10);
      const nextCount = count + 1;
      localStorage.setItem('anon_actions_count', String(nextCount));
      setAnonCount(nextCount);
      window.dispatchEvent(new Event('anon-count-changed'));
    }
  }, [searchQuery, currentUser]);

  // Helper to trigger and auto-dismiss toast notifications
  const triggerToast = (message) => {
    setToast(message);
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchVal);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchVal]);

  // Fetch paginated database recipes
  const loadRecipes = useCallback(async (currentOffset, append = false) => {
    try {
      const isVegParam = dietFilter === 'veg' ? true : (dietFilter === 'non-veg' ? false : null);
      const list = await fetchRecipes({
        q: searchQuery,
        cuisine: selectedCuisine,
        isVeg: isVegParam,
        limit: 20,
        offset: currentOffset,
      });

      if (append) {
        setRecipes(prev => [...prev, ...list]);
      } else {
        setRecipes(list);
      }

      if (searchQuery && searchQuery.trim()) {
        setHasMore(false);
      } else {
        setHasMore(list.length === 20);
      }
    } catch (err) {
      console.error('Error fetching recipes:', err);
    }
  }, [fetchRecipes, searchQuery, selectedCuisine, dietFilter]);

  // Load recipes on filter parameters change
  useEffect(() => {
    setOffset(0);
    setRecipes([]);
    setHasMore(true);
    loadRecipes(0, false);
  }, [selectedCuisine, dietFilter, searchQuery, loadRecipes]);

  // Update Page title dynamically depending on selected state route
  useEffect(() => {
    document.title = 'WHAT SHOULD I COOK? 🍳';
  }, [location.pathname]);

  // Select a random recipe from the backend
  const handleGenerate = async () => {
    try {
      const randomId = await fetchRandomRecipeId();
      if (randomId) {
        navigate(`/recipe/${randomId}`);
      } else {
        triggerToast("⚠️ NO RECIPES IN DATABASE TO CHOOSE FROM!");
      }
    } catch (err) {
      console.error('Failed to generate random recipe:', err);
    }
  };

  const adaptRecipe = (r) => {
    return {
      idMeal: r.recipe_id || r.id || r.idMeal,
      strMeal: r.name || r.strMeal,
      strMealThumb: r.image_url || r.strMealThumb || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800',
      strArea: r.cuisine || r.strArea,
      strCategory: r.category || r.strCategory,
      is_veg: r.is_veg !== undefined ? r.is_veg : null,
    };
  };

  return (
    <div className="min-h-screen bg-brutal-white font-body flex flex-col antialiased">
      {/* Header */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-grow">
        <Routes>
          {/* Recipe Generator Route (Public) */}
          <Route
            path="/"
            element={
              <div>
                {/* Hero Section */}
                <section className="border-b-2 border-ink">
                  <div className="mx-auto max-w-7xl px-6 pb-14 pt-16 md:pb-20 md:pt-24">
                    <div className="grid gap-10 md:grid-cols-12 md:items-end">
                      <div className="md:col-span-8">
                        <p className="eyebrow mb-4 text-tomato">The Feed · Vol. 04</p>
                        <h1 className="font-display text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
                          Seasonal recipes<br />
                          <span className="text-tomato">for the curious cook.</span>
                        </h1>
                        <p className="mt-6 max-w-xl text-base text-muted-foreground">
                          A slow catalog of home-tested recipes from cooks around the world. No thousand-word
                          intros. Just what to make and how to make it.
                        </p>
                      </div>
                      
                      {/* Stats & Generator Controller Block */}
                      <div className="md:col-span-4 space-y-6">
                        <div className="border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_0_var(--ink)]">
                          <p className="eyebrow mb-3 text-tomato">COMMUNITY STATS</p>
                          <p className="font-display text-2xl font-bold uppercase tracking-tight mb-2">
                            AMBROSIA BY THE NUMBERS
                          </p>
                          <div className="mt-4 flex items-baseline gap-8 border-t-2 border-ink pt-4">
                            <div>
                              <p className="font-display text-3xl font-black">{formatStat(stats.total_users)}</p>
                              <p className="eyebrow text-xs text-muted-foreground uppercase tracking-widest mt-1">Cooks</p>
                            </div>
                            <div>
                              <p className="font-display text-3xl font-black">{formatStat(stats.total_recipes)}</p>
                              <p className="eyebrow text-xs text-muted-foreground uppercase tracking-widest mt-1">Recipes</p>
                            </div>
                          </div>
                        </div>

                        <div className="border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_0_var(--ink)]">
                          <p className="eyebrow mb-2 text-tomato">LET FATE DECIDE</p>
                          <p className="font-display text-xl font-bold uppercase tracking-tight mb-4">
                            Can't decide what to cook?
                          </p>
                          <button
                            onClick={() => navigate('/discover')}
                            className="w-full border-2 border-ink bg-tomato py-3 font-display text-xs font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)] cursor-pointer"
                          >
                            DISCOVER RECIPES 🍳
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <FilterBar
                  selectedCuisine={selectedCuisine}
                  onSelectCuisine={setSelectedCuisine}
                  dietFilter={dietFilter}
                  onDietFilterChange={setDietFilter}
                  searchVal={searchVal}
                  onSearchChange={setSearchVal}
                />

                {/* Error State */}
                {error && (
                  <ErrorState
                    message={error}
                    onRetry={() => loadRecipes(0, false)}
                  />
                )}

                {/* Recipes Feed Grid Catalog */}
                <section className="mx-auto max-w-7xl px-6 py-14">
                  <div className="mb-8 flex items-end justify-between select-none">
                    <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                      {recipes.length} recipe{recipes.length === 1 ? "" : "s"}
                    </h2>
                    <p className="eyebrow text-muted-foreground">Curated · Updated daily</p>
                  </div>

                  {loading && recipes.length === 0 ? (
                    <LoadingState />
                  ) : recipes.length === 0 ? (
                    <div className="border-2 border-dashed border-ink/30 py-24 text-center bg-surface shadow-brut select-none">
                      <p className="font-display text-xl font-semibold text-foreground">Nothing matches those filters.</p>
                      <p className="mt-2 text-sm text-muted-foreground">Try clearing a filter or search term.</p>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {recipes.map((r) => (
                          <FavoriteCard
                            key={r.recipe_id || r.id || r.idMeal}
                            recipe={adaptRecipe(r)}
                            onView={(adapted) => navigate(`/recipe/${adapted.idMeal}`)}
                          />
                        ))}
                      </div>
                      
                      {hasMore && (
                        <div className="pt-4 flex justify-center select-none">
                          <button
                            onClick={() => {
                              const nextOffset = offset + 20;
                              setOffset(nextOffset);
                              loadRecipes(nextOffset, true);
                            }}
                            disabled={loading}
                            className="border-2 border-ink bg-surface px-6 py-3 text-xs font-semibold uppercase tracking-widest text-foreground shadow-brut hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-brut-sm transition-transform cursor-pointer disabled:opacity-50"
                          >
                            Load more
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              </div>
            }
          />


          {/* Recipe Detail Route */}
          <Route path="/recipe/:recipeId" element={<RecipeDetail />} />

          {/* Discover Route */}
          <Route path="/discover" element={<Discover />} />

          {/* Authentication Sign In Route */}
          <Route path="/signin" element={<SignIn />} />

          {/* Authentication Sign Up Route */}
          <Route path="/signup" element={<SignUp />} />

          {/* Profile Route */}
          <Route path="/profile/:userId" element={<Profile />} />

          {/* Profile Followers Route */}
          <Route path="/profile/:userId/followers" element={<Followers defaultTab="followers" />} />

          {/* Profile Following Route */}
          <Route path="/profile/:userId/following" element={<Followers defaultTab="following" />} />

          {/* Submit Recipe Route (Protected) */}
          <Route
            path="/submit"
            element={
              <ProtectedRoute>
                <SubmitRecipe />
              </ProtectedRoute>
            }
          />

          {/* Plan Route (Protected) */}
          <Route
            path="/plan"
            element={
              <ProtectedRoute>
                <PlanMyWeek />
              </ProtectedRoute>
            }
          />

          {/* Settings Route (Protected) */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />

          {/* People / User Search Route */}
          <Route path="/people" element={<People />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t-4 border-black bg-black py-8 text-center text-white select-none">
        <p className="font-heading font-black text-sm md:text-base uppercase tracking-widest">
          AMBROSIA · BUILT FOR THE KAGGLE VIBE CODING CAPSTONE · 2026
        </p>
      </footer>

      {/* Toast Notification Pop-up */}
      {toast && (
        <div
          role="alert"
          className="fixed bottom-6 right-6 z-50 bg-brutal-green text-black border-4 border-black p-4 shadow-brutal font-black uppercase tracking-wider flex items-center gap-3 animate-[pulse_1s_ease-in-out_1]"
        >
          <span>{toast}</span>
          <button
            onClick={() => setToast(null)}
            className="font-extrabold hover:bg-black hover:text-white bg-brutal-white border-2 border-black w-6 h-6 flex items-center justify-center text-xs shadow-[1px_1px_0px_0px_#000]"
          >
            ✕
          </button>
        </div>
      )}

      {/* Anonymous limit warning modal */}
      {!currentUser && anonCount >= 15 && location.pathname !== '/signin' && location.pathname !== '/signup' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
          <div className="max-w-md w-full border-4 border-ink bg-surface p-8 shadow-[8px_8px_0_0_var(--ink)] text-center">
            <div className="w-16 h-16 bg-tomato border-4 border-ink flex items-center justify-center mx-auto mb-6 shadow-[3px_3px_0_0_var(--ink)]">
              <span className="text-3xl">🛑</span>
            </div>
            <h2 className="font-display text-2xl font-black uppercase tracking-tight mb-4">
              ACTION LIMIT REACHED
            </h2>
            <p className="text-muted-foreground mb-6 font-semibold">
              You have viewed or searched 15 recipes as an anonymous user. Please Sign In or Sign Up to unlock unlimited recipes, weekly meal planning, shopping lists, and social features!
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate('/signup')}
                className="w-full border-2 border-ink bg-tomato py-3 font-display text-sm font-semibold uppercase tracking-widest text-background shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)] cursor-pointer"
              >
                Create Free Account 🍳
              </button>
              <button
                onClick={() => navigate('/signin')}
                className="w-full border-2 border-ink bg-surface py-3 font-display text-sm font-semibold uppercase tracking-widest text-foreground shadow-[4px_4px_0_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_0_var(--ink)] cursor-pointer"
              >
                Sign In 🔑
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
