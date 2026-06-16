import React from 'react';

/**
 * Loading state component styled with Neo-Brutalist themes.
 */
export default function LoadingState() {
  return (
    <div className="flex items-center justify-center p-12 min-h-[400px]">
      <div className="bg-white border-4 border-black p-8 rounded-none shadow-brutal text-center max-w-sm w-full">
        <div className="text-6xl mb-6 select-none animate-spin inline-block origin-center">
          🔪
        </div>
        <h2 className="text-xl md:text-2xl font-black uppercase tracking-wider text-black select-none">
          SEARCHING THE KITCHEN...
        </h2>
        <div className="mt-4 w-full bg-black h-2 border border-black">
          <div className="bg-brutal-yellow h-full w-2/3 animate-[pulse_1.5s_infinite]"></div>
        </div>
      </div>
    </div>
  );
}
