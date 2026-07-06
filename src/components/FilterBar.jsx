import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useRecipe } from '../hooks/useRecipe';

/**
 * FilterBar component for searching and selecting cuisines/veg filters, styled to match Lovable.
 * @param {Object} props
 * @param {string} props.selectedCuisine - Current selected cuisine ('ALL' or name)
 * @param {Function} props.onSelectCuisine - Callback when a cuisine is selected
 * @param {boolean} props.vegOnly - Whether veg-only filter is active
 * @param {Function} props.onToggleVegOnly - Callback to toggle veg filter
 * @param {string} props.searchVal - Current search input string
 * @param {Function} props.onSearchChange - Callback when search input text changes
 */
export default function FilterBar({
  selectedCuisine,
  onSelectCuisine,
  dietFilter,
  onDietFilterChange,
  searchVal,
  onSearchChange,
}) {
  const [cuisines, setCuisines] = useState([]);
  const [loading, setLoading] = useState(false);
  const { fetchCuisines } = useRecipe();

  // Load distinct cuisines from the backend
  useEffect(() => {
    async function loadCuisines() {
      setLoading(true);
      try {
        const list = await fetchCuisines();
        setCuisines(list);
      } catch (err) {
        console.error('Failed to load database cuisines:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCuisines();
  }, [fetchCuisines]);

  return (
    <section className="sticky top-16 z-30 border-b-2 border-ink bg-background/90 backdrop-blur select-none">
      <div className="mx-auto max-w-7xl px-6 py-4 flex flex-col gap-4">
        {/* Top Row: Search and Controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          
          {/* Search input */}
          <div className="flex items-center gap-3 border-2 border-ink bg-surface px-4 py-2.5 w-full sm:max-w-md">
            <Search className="size-4 text-muted-foreground" />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search recipes, ingredients..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground border-none focus:ring-0 p-0 text-foreground"
            />
            <kbd className="border border-ink/40 bg-surface-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">/</kbd>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* 3-State Diet Filter Segmented Control */}
            <div className="flex border-2 border-ink bg-background text-[10px] font-black uppercase tracking-widest select-none">
              <button
                type="button"
                onClick={() => onDietFilterChange('all')}
                className={`px-3 py-1.5 border-r-2 border-ink transition-colors cursor-pointer ${
                  dietFilter === 'all' ? 'bg-tomato text-background' : 'bg-surface text-foreground hover:bg-surface-muted'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => onDietFilterChange('veg')}
                className={`px-3 py-1.5 border-r-2 border-ink transition-colors cursor-pointer ${
                  dietFilter === 'veg' ? 'bg-olive text-background' : 'bg-surface text-foreground hover:bg-surface-muted'
                }`}
              >
                Veg 🌱
              </button>
              <button
                type="button"
                onClick={() => onDietFilterChange('non-veg')}
                className={`px-3 py-1.5 transition-colors cursor-pointer ${
                  dietFilter === 'non-veg' ? 'bg-ink text-background' : 'bg-surface text-foreground hover:bg-surface-muted'
                }`}
              >
                Non-Veg 🍗
              </button>
            </div>

            {/* Sort button (Visual placeholder) */}
            <button 
              disabled
              className="inline-flex items-center gap-2 border-2 border-ink bg-surface-muted/50 text-muted-foreground px-3 py-1.5 text-xs font-semibold uppercase tracking-widest opacity-60 cursor-not-allowed"
            >
              <SlidersHorizontal className="size-3" />
              Sort
            </button>
          </div>

        </div>

        {/* Divider line between search and cuisine pills */}
        <div className="h-px bg-ink/10 w-full" />

        {/* Bottom Row: Cuisine Pills (Full width wrapping) */}
        <div className="flex flex-wrap items-center gap-2 pb-1">
          {/* ALL Button */}
          <button
            onClick={() => onSelectCuisine('ALL')}
            className={`border-2 border-ink px-3 py-1.5 text-xs font-semibold uppercase tracking-widest transition-all hover:-translate-y-0.5 cursor-pointer ${
              selectedCuisine === 'ALL'
                ? 'bg-ink text-background shadow-[3px_3px_0_0_var(--tomato)] translate-x-[1px] translate-y-[1px]'
                : 'bg-surface text-foreground hover:shadow-[3px_3px_0_0_var(--ink)]'
            }`}
          >
            ALL 🌍
          </button>

          {cuisines.map((cuisine) => {
            const active = selectedCuisine === cuisine;
            return (
              <button
                key={cuisine}
                onClick={() => onSelectCuisine(cuisine)}
                className={`border-2 border-ink px-3 py-1.5 text-xs font-semibold uppercase tracking-widest transition-all hover:-translate-y-0.5 cursor-pointer ${
                  active
                    ? 'bg-ink text-background shadow-[3px_3px_0_0_var(--tomato)] translate-x-[1px] translate-y-[1px]'
                    : 'bg-surface text-foreground hover:shadow-[3px_3px_0_0_var(--ink)]'
                }`}
              >
                {cuisine}
              </button>
            );
          })}

          {loading && cuisines.length === 0 && (
            <span className="text-xs text-muted-foreground animate-pulse px-2">
              Loading cuisines...
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
