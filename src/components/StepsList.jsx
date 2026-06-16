import React from 'react';

/**
 * StepsList component displaying numbered recipe instructions.
 * @param {Object} props
 * @param {Array<string>} props.steps - List of cleaned recipe steps
 */
export default function StepsList({ steps }) {
  if (!steps || steps.length === 0) {
    return (
      <div className="bg-white border-2 border-black p-6 rounded-none shadow-brutal">
        <p className="text-black font-bold">No preparation instructions provided.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-black p-6 rounded-none shadow-brutal">
      <h3 className="text-xl font-black uppercase tracking-tight mb-6 border-b-2 border-black pb-2 text-black">
        Instructions 📖
      </h3>
      <div className="space-y-6">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-start gap-4">
            {/* Step Number Badge */}
            <div className="bg-brutal-yellow border-2 border-black w-8 h-8 flex items-center justify-center font-black text-lg text-black flex-shrink-0 select-none shadow-[2px_2px_0px_0px_#000000]">
              {idx + 1}
            </div>
            {/* Step Content */}
            <p className="text-black font-semibold text-sm md:text-base leading-relaxed pt-0.5">
              {step}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
