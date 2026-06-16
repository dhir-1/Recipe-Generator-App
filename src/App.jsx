import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import RecipeCard from './components/RecipeCard';
import FavoritesGrid from './components/FavoritesGrid';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';
import { useRecipe } from './hooks/useRecipe';
import { useFavorites } from './hooks/useFavorites';

/**
 * Main App Component orchestrating navigation, state sync, and custom notifications.
 */
function App() {
  const [activeTab, setActiveTab] = useState('generator');
  const [toast, setToast] = useState(null);

  const {
    recipe,
    loading,
    error,
    selectedCuisine,
    setSelectedCuisine,
    fetchRandomRecipe,
    fetchByCuisine,
    setRecipe,
  } = useRecipe();

  const {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
  } = useFavorites();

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

  // Update Page title dynamically depending on selected state
  useEffect(() => {
    if (activeTab === 'generator' && recipe) {
      document.title = `${recipe.strMeal.toUpperCase()} 🍳`;
    } else if (activeTab === 'favorites') {
      document.title = `FAVORITES ❤️ (${favorites.length})`;
    } else {
      document.title = 'WHAT SHOULD I COOK? 🍳';
    }
  }, [activeTab, recipe, favorites.length]);

  // Smooth scroll to recipe card on load
  useEffect(() => {
    if (recipe && !loading && activeTab === 'generator') {
      const timer = setTimeout(() => {
        const element = document.getElementById('recipe-section');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [recipe, loading, activeTab]);

  const handleToggleFavorite = (targetRecipe) => {
    const id = targetRecipe.idMeal;
    if (isFavorite(id)) {
      removeFavorite(id);
      triggerToast(`💔 REMOVED "${targetRecipe.strMeal.toUpperCase()}" FROM FAVORITES!`);
    } else {
      addFavorite(targetRecipe);
      triggerToast(`💖 SAVED "${targetRecipe.strMeal.toUpperCase()}" TO FAVORITES!`);
    }
  };

  const handleViewRecipeFromFavs = (favRecipe) => {
    setRecipe(favRecipe);
    setSelectedCuisine('ALL');
    setActiveTab('generator');
  };

  const handleGenerate = () => {
    if (selectedCuisine === 'ALL') {
      fetchRandomRecipe();
    } else {
      fetchByCuisine(selectedCuisine);
    }
  };

  return (
    <div className="min-h-screen bg-brutal-white font-body flex flex-col antialiased">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        favoritesCount={favorites.length}
      />

      {/* Main Content Area */}
      <main className="flex-grow">
        {activeTab === 'generator' ? (
          <div>
            {/* Filter Bar */}
            <FilterBar
              selectedCuisine={selectedCuisine}
              onSelectCuisine={(cuisine) => {
                setSelectedCuisine(cuisine);
                // Trigger auto-generation on filter change for instant feedback
                if (cuisine === 'ALL') {
                  fetchRandomRecipe();
                } else {
                  fetchByCuisine(cuisine);
                }
              }}
            />

            {/* Error State */}
            {error && (
              <ErrorState
                message={error}
                onRetry={handleGenerate}
              />
            )}

            {/* Loading State */}
            {loading && <LoadingState />}

            {/* Hero Section (Show when app has loaded and no recipe is fetched yet) */}
            {!recipe && !loading && !error && (
              <div className="max-w-4xl mx-auto px-4 py-16 flex flex-col items-center text-center select-none">
                <div className="bg-white border-4 border-black p-8 md:p-12 rounded-none shadow-brutal max-w-2xl">
                  <div className="text-7xl mb-6 animate-bounce">🎲</div>
                  <h2 className="text-3xl md:text-5xl font-heading font-black uppercase tracking-tight text-black mb-4">
                    LET FATE DECIDE!
                  </h2>
                  <p className="text-black font-semibold border-2 border-black bg-brutal-white p-4 mb-8 leading-relaxed">
                    Can't decide what to cook tonight? Tap below to fetch a surprise meal from around the world. Filter by cuisine using the bar above if you're craving a specific vibe!
                  </p>
                  
                  <button
                    onClick={handleGenerate}
                    className="w-full sm:w-auto px-10 py-5 bg-brutal-yellow text-black font-heading font-black uppercase tracking-widest text-lg md:text-xl border-4 border-black transition-all duration-100 shadow-brutal hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-brutal-hover active:translate-x-[5px] active:translate-y-[5px] active:shadow-none"
                  >
                    GENERATE RECIPE 🍳
                  </button>
                </div>
              </div>
            )}

            {/* Recipe Card Display */}
            {recipe && !loading && !error && (
              <div id="recipe-section" className="scroll-mt-12">
                <RecipeCard
                  recipe={recipe}
                  isFav={isFavorite(recipe.idMeal)}
                  onToggleFavorite={handleToggleFavorite}
                  onTryAnother={handleGenerate}
                />
              </div>
            )}
          </div>
        ) : (
          /* Favorites Tab */
          <FavoritesGrid
            favorites={favorites}
            onViewRecipe={handleViewRecipeFromFavs}
            onRemoveFavorite={(id) => {
              const item = favorites.find(fav => fav.idMeal === id);
              removeFavorite(id);
              if (item) {
                triggerToast(`💔 REMOVED "${item.strMeal.toUpperCase()}" FROM FAVORITES!`);
              }
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t-4 border-black bg-black py-8 text-center text-white select-none">
        <p className="font-heading font-black text-sm md:text-base uppercase tracking-widest">
          MADE WITH 🍳 & 🖤 BY ANTIGRAVITY CO.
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
    </div>
  );
}

export default App;
