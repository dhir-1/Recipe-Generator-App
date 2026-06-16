import React, { useState, useEffect } from 'react';

/**
 * FilterBar component for selecting cuisines.
 * Fetches all cuisines from TheMealDB on mount and displays them in a scrollable bar.
 * @param {Object} props
 * @param {string} props.selectedCuisine - Current selected cuisine ('ALL' or name)
 * @param {Function} props.onSelectCuisine - Callback when a cuisine is selected
 */
export default function FilterBar({ selectedCuisine, onSelectCuisine }) {
  const [cuisines, setCuisines] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchCuisines() {
      setLoading(true);
      try {
        const response = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?a=list');
        if (!response.ok) {
          throw new Error('Failed to fetch cuisines');
        }
        const data = await response.json();
        if (data.meals) {
          // Map to list of cuisine names
          const cuisineList = data.meals.map(item => item.strArea);
          setCuisines(cuisineList);
        }
      } catch (err) {
        console.error('Error fetching cuisines list:', err);
        // Fallback cuisines if API is flaky
        setCuisines([
          'American', 'British', 'Canadian', 'Chinese', 'French', 'Indian', 
          'Italian', 'Japanese', 'Mexican', 'Spanish', 'Thai'
        ]);
      } finally {
        setLoading(false);
      }
    }

    fetchCuisines();
  }, []);

  return (
    <div className="w-full bg-brutal-white border-b-2 border-black py-4 select-none">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-xs font-black uppercase tracking-widest mb-2 text-black">
          Filter by Cuisine:
        </div>
        
        {/* Scrollable container */}
        <div className="flex gap-3 overflow-x-auto pb-2 pt-1 no-scrollbar scroll-smooth">
          {/* ALL Button */}
          <button
            onClick={() => onSelectCuisine('ALL')}
            className={`flex-shrink-0 px-4 py-2 text-xs font-black tracking-widest uppercase border-2 border-black transition-all duration-100 ${
              selectedCuisine === 'ALL'
                ? 'bg-brutal-yellow translate-x-[2px] translate-y-[2px] shadow-none'
                : 'bg-white shadow-brutal hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-brutal-hover active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
            }`}
          >
            ALL 🌍
          </button>

          {/* Cuisine list */}
          {cuisines.map((cuisine) => (
            <button
              key={cuisine}
              onClick={() => onSelectCuisine(cuisine)}
              className={`flex-shrink-0 px-4 py-2 text-xs font-black tracking-widest uppercase border-2 border-black transition-all duration-100 ${
                selectedCuisine === cuisine
                  ? 'bg-brutal-yellow translate-x-[2px] translate-y-[2px] shadow-none'
                  : 'bg-white shadow-brutal hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-brutal-hover active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
              }`}
            >
              {cuisine}
            </button>
          ))}
          
          {loading && cuisines.length === 0 && (
            <div className="flex items-center text-xs font-black text-black animate-pulse px-4">
              LOADING CUISINES...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
