import React from 'react';

/**
 * Error state component displaying failure details and a retry trigger.
 * @param {Object} props
 * @param {string} props.message - Error message details
 * @param {Function} props.onRetry - Function to retry the last action
 */
export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex items-center justify-center p-12 min-h-[400px]">
      <div className="bg-white border-4 border-black p-8 rounded-none shadow-brutal text-center max-w-md w-full">
        <div className="text-6xl mb-6 select-none">
          😤
        </div>
        <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-brutal-red mb-4">
          KITCHEN IS CLOSED
        </h2>
        <p className="text-black font-semibold border-2 border-black bg-brutal-white p-4 mb-6 leading-relaxed">
          {message || "We couldn't connect to the pantry. Please try again!"}
        </p>
        <button
          onClick={onRetry}
          className="w-full py-3 bg-brutal-red border-2 border-black text-black font-black uppercase tracking-widest transition-all duration-100 shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-hover active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
        >
          REOPEN KITCHEN 🍳
        </button>
      </div>
    </div>
  );
}
