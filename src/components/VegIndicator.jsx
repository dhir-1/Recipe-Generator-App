import React from 'react';

/**
 * VegIndicator displays a classic Indian style veg/non-veg dot indicator.
 * @param {Object} props
 * @param {string} props.type - "veg" | "nonveg"
 * @param {boolean} [props.showLabel=false] - Whether to show the text label next to the dot
 * @param {string} [props.className=""] - Optional class styles
 */
export default function VegIndicator({ type, showLabel = false, className = "" }) {
  const isVeg = type === "veg";
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest ${className}`}
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
    >
      <span
        aria-hidden
        className="grid size-3 place-items-center border border-ink bg-background"
      >
        <span
          className={`size-1.5 rounded-full ${
            isVeg ? "bg-olive" : "bg-tomato"
          }`}
        />
      </span>
      {showLabel && <span>{isVeg ? "Veg" : "Non-veg"}</span>}
    </span>
  );
}
