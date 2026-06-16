import React from 'react';

/**
 * Header component with Neo-Brutalist brand identity and tab navigation.
 * @param {Object} props
 * @param {string} props.activeTab - Active tab identifier ('generator' or 'favorites')
 * @param {Function} props.setActiveTab - State setter function for active tab
 * @param {number} props.favoritesCount - The total count of favorited recipes
 */
export default function Header({ activeTab, setActiveTab, favoritesCount }) {
  return (
    <header className="w-full pt-8 pb-4 px-4 border-b-4 border-black bg-white select-none">
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-6">
        {/* App Title */}
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-black text-center leading-none">
          WHAT SHOULD I COOK? <span className="inline-block animate-[bounce_1.5s_infinite]">🍳</span>
        </h1>
        
        {/* Navigation Tabs */}
        <nav className="flex justify-center items-center gap-4 w-full max-w-md mt-2">
          {/* Generator Tab */}
          <button
            onClick={() => setActiveTab('generator')}
            aria-selected={activeTab === 'generator'}
            role="tab"
            className={`w-1/2 py-3 px-4 text-center font-black uppercase tracking-wider text-sm md:text-base border-2 border-black transition-all duration-100 ${
              activeTab === 'generator'
                ? 'bg-brutal-yellow translate-x-[3px] translate-y-[3px] shadow-none'
                : 'bg-white shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-hover active:translate-x-[3px] active:translate-y-[3px] active:shadow-none'
            }`}
          >
            GENERATOR 🍲
          </button>

          {/* Favorites Tab */}
          <button
            onClick={() => setActiveTab('favorites')}
            aria-selected={activeTab === 'favorites'}
            role="tab"
            className={`w-1/2 py-3 px-4 text-center font-black uppercase tracking-wider text-sm md:text-base border-2 border-black transition-all duration-100 ${
              activeTab === 'favorites'
                ? 'bg-brutal-yellow translate-x-[3px] translate-y-[3px] shadow-none'
                : 'bg-white shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-hover active:translate-x-[3px] active:translate-y-[3px] active:shadow-none'
            }`}
          >
            FAVORITES ❤️ ({favoritesCount})
          </button>
        </nav>
      </div>
    </header>
  );
}
