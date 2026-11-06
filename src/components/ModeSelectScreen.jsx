import { useState } from 'react';

const MODES = [
  {
    id: 'ice-cream',
    label: 'Ice cream',
    outcome: 'Rich, creamy and scoopable',
    detail: 'Ideal for cream or milk-based recipes with a classic frozen-dessert texture.',
    programme: 'Ice Cream',
  },
  {
    id: 'lite-ice-cream',
    label: 'Lite ice cream',
    outcome: 'Lower-fat, smoother texture',
    detail: 'Balanced for recipes under 200 calories per serving. Less fat, same satisfaction.',
    programme: 'Lite Ice Cream',
  },
  {
    id: 'gelato',
    label: 'Gelato',
    outcome: 'Dense texture with less aeration',
    detail: 'Softer finish and a silkier consistency than standard ice cream.',
    programme: 'Gelato',
  },
  {
    id: 'sorbet',
    label: 'Sorbet',
    outcome: 'Fruity, bright and dairy-free',
    detail: 'Best with fruit purées, juices or coconut water bases. No dairy needed.',
    programme: 'Sorbet',
  },
  {
    id: 'frozen-yogurt',
    label: 'Frozen yogurt',
    outcome: 'Tangy, lighter and creamy',
    detail: 'Yogurt-based for a probiotic-friendly frozen treat with a pleasant tartness.',
    programme: 'Frozen Yogurt',
  },
  {
    id: 'smoothie-bowl',
    label: 'Smoothie bowl',
    outcome: 'Thick, spoonable and nutritious',
    detail: 'Soft-serve consistency. Great topped with granola, seeds and fresh fruit.',
    programme: 'Smoothie Bowl',
  },
];

export default function ModeSelectScreen({ selectedModes, setSelectedModes, onBack, onNext }) {
  // Phase 1: single-select (clear UX, matches the brief)
  const selected = [...selectedModes][0] || null;
  const select = (id) => setSelectedModes(new Set([id]));

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F8F7F4]"
      style={{ paddingTop: 'max(52px, env(safe-area-inset-top, 52px))' }}
    >
      {/* Nav bar */}
      <div className="flex items-center justify-between px-5 mb-6">
        <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-[#E4E0DB] active:scale-90">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#201D1B" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        </button>
        <span className="text-[13px] font-medium text-[#A29D97]">Step 1 of 2</span>
        <div className="w-9" /> {/* spacer */}
      </div>

      {/* Header */}
      <div className="px-5 mb-5">
        <h2 className="text-[22px] font-bold text-[#201D1B]">Choose your result</h2>
        <p className="text-[14px] text-[#706B66] mt-1 leading-snug">
          Select the texture you want. CreamiLab will balance the recipe for that programme.
        </p>
      </div>

      {/* Mode list */}
      <div className="flex-1 overflow-y-auto scroll-ios px-5 pb-4">
        <div className="flex flex-col gap-2">
          {MODES.map((mode, i) => {
            const isSelected = selected === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => select(mode.id)}
                className="w-full flex items-start gap-4 bg-white rounded-2xl px-4 py-4 text-left active:scale-[0.99] transition-all"
                style={{
                  border: isSelected ? '1.5px solid #F26372' : '1px solid #E4E0DB',
                  backgroundColor: isSelected ? '#FFF9FA' : '#FFFFFF',
                  animationDelay: `${i * 30}ms`,
                }}
              >
                {/* Radio */}
                <div className="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5"
                  style={{ borderColor: isSelected ? '#F26372' : '#C5C0BB', backgroundColor: isSelected ? '#F26372' : 'transparent' }}>
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-semibold text-[#201D1B]">{mode.label}</p>
                  <p className="text-[13px] text-[#706B66] mt-0.5">{mode.outcome}</p>
                  {isSelected && (
                    <div className="mt-2.5 pt-2.5 border-t border-[#F1EFEB] anim-fade-in">
                      <p className="text-[12px] text-[#706B66] leading-snug">{mode.detail}</p>
                      <p className="text-[11px] text-[#A29D97] mt-1.5">
                        Programme: <span className="font-medium text-[#706B66]">{mode.programme}</span>
                      </p>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div
        className="px-5 pt-3 bg-[#F8F7F4] border-t border-[#E4E0DB]"
        style={{ paddingBottom: 'max(28px, env(safe-area-inset-bottom, 28px))' }}
      >
        <button
          onClick={onNext}
          disabled={!selected}
          className="w-full py-4 rounded-full text-[15px] font-semibold transition-all active:scale-95"
          style={selected
            ? { backgroundColor: '#F26372', color: 'white', boxShadow: '0 8px 24px rgba(242,99,114,0.32)' }
            : { backgroundColor: '#F1EFEB', color: '#C5C0BB' }
          }
        >
          Continue
        </button>
      </div>
    </div>
  );
}
