import React, { useState, useEffect } from 'react';

/**
 * IngredientList component displaying checklist of ingredients.
 * @param {Object} props
 * @param {Array<{name: string, measure: string}>} props.ingredients - List of parsed ingredient objects
 */
export default function IngredientList({ ingredients }) {
  const [checkedItems, setCheckedItems] = useState({});

  // Reset checked state when ingredients change (e.g., when a new recipe is loaded)
  useEffect(() => {
    setCheckedItems({});
  }, [ingredients]);

  const toggleChecked = (index) => {
    setCheckedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  if (!ingredients || ingredients.length === 0) {
    return (
      <div className="bg-white border-2 border-black p-6 rounded-none shadow-brutal">
        <p className="text-black font-bold">No ingredients required.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-black p-6 rounded-none shadow-brutal select-none">
      <h3 className="text-xl font-black uppercase tracking-tight mb-4 border-b-2 border-black pb-2 text-black flex items-center justify-between">
        <span>Ingredients</span>
        <span className="text-sm font-bold bg-brutal-blue text-white px-2 py-0.5 border border-black">
          {Object.values(checkedItems).filter(Boolean).length} / {ingredients.length}
        </span>
      </h3>
      
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ingredients.map((item, idx) => {
          const isChecked = !!checkedItems[idx];
          return (
            <li
              key={idx}
              onClick={() => toggleChecked(idx)}
              className="flex items-start gap-3 cursor-pointer group"
            >
              {/* Custom Brutalist Checkbox */}
              <div
                className={`w-6 h-6 border-2 border-black flex items-center justify-center flex-shrink-0 transition-all ${
                  isChecked ? 'bg-brutal-yellow' : 'bg-white'
                } group-hover:scale-105`}
              >
                {isChecked && (
                  <svg
                    className="w-4 h-4 text-black stroke-[3px]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
              
              <span
                className={`text-sm md:text-base font-bold transition-all leading-tight ${
                  isChecked ? 'line-through text-neutral-500' : 'text-black'
                }`}
              >
                {item.measure ? (
                  <span className="font-extrabold text-neutral-700 bg-neutral-100 border border-neutral-300 px-1.5 py-0.5 text-xs mr-1.5 rounded-none uppercase">
                    {item.measure}
                  </span>
                ) : null}
                {item.name}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
