import { useState } from 'react';
import { calculateNutrition } from '../utils/nutrition';

export default function NutritionPanel({ ingredients }) {
  const [view, setView]         = useState('serving'); // 'serving' | 'pint'
  const [servings, setServings] = useState(2);
  const [expanded, setExpanded] = useState(false);

  const { perServing, total } = calculateNutrition(ingredients, servings);
  const display = view === 'serving' ? perServing : total;

  return (
    <div className="bg-white rounded-2xl overflow-hidden mt-3" style={{ border: '1px solid #E4E0DB' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <span className="text-[13px] font-semibold text-[#201D1B]">Nutrition</span>
        <div className="flex items-center gap-1.5 p-0.5 rounded-full bg-[#F1EFEB]">
          {['serving', 'pint'].map(v => (
            <button key={v} onClick={() => setView(v)}
              className="px-3 py-1 rounded-full text-[11px] font-medium transition-all active:scale-95"
              style={view === v
                ? { backgroundColor: '#FFFFFF', color: '#201D1B', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }
                : { color: '#A29D97' }
              }>
              {v === 'serving' ? 'Per serving' : 'Per pint'}
            </button>
          ))}
        </div>
      </div>

      {/* Serving count */}
      <div className="flex items-center gap-2 px-4 mb-3">
        <button onClick={() => setServings(s => Math.max(1, s - 1))}
          className="w-6 h-6 rounded-full bg-[#F1EFEB] flex items-center justify-center text-[#706B66] font-semibold text-sm active:scale-90">
          −
        </button>
        <span className="text-[12px] text-[#706B66]">{servings} serving{servings > 1 ? 's' : ''} per pint</span>
        <button onClick={() => setServings(s => Math.min(6, s + 1))}
          className="w-6 h-6 rounded-full bg-[#F1EFEB] flex items-center justify-center text-[#706B66] font-semibold text-sm active:scale-90">
          +
        </button>
      </div>

      {/* Macro grid */}
      <div className="grid grid-cols-4 divide-x divide-[#F1EFEB] px-0 border-t border-[#F1EFEB]">
        {[
          { key: 'cal',     label: 'Calories', unit: 'kcal' },
          { key: 'protein', label: 'Protein',  unit: 'g'    },
          { key: 'fat',     label: 'Fat',      unit: 'g'    },
          { key: 'carbs',   label: 'Carbs',    unit: 'g'    },
        ].map(m => (
          <div key={m.key} className="flex flex-col items-center py-3 gap-0.5">
            <span className="text-[17px] font-bold text-[#201D1B] tabular-nums leading-none">{display[m.key]}</span>
            <span className="text-[9px] text-[#A29D97] uppercase tracking-wide">{m.unit}</span>
            <span className="text-[10px] text-[#706B66]">{m.label}</span>
          </div>
        ))}
      </div>

      {/* Expand */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between px-4 py-3 border-t border-[#F1EFEB] text-[12px] text-[#706B66] active:bg-[#F8F7F4]"
      >
        <span>{expanded ? 'Hide details' : 'View full nutrition'}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#A29D97" strokeWidth="2" strokeLinecap="round"
          style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-[#F1EFEB] anim-fade-in">
          <p className="text-[11px] text-[#A29D97] mb-3 leading-snug">
            Estimated nutrition — values vary by ingredient brand and serving size.
          </p>
          {[
            { label: 'Sugar',          value: Math.round((display.carbs || 0) * 0.6), unit: 'g'   },
            { label: 'Saturated fat',  value: Math.round((display.fat   || 0) * 0.4), unit: 'g'   },
            { label: 'Fibre',          value: Math.round((display.carbs || 0) * 0.05), unit: 'g'  },
          ].map(row => (
            <div key={row.label} className="flex justify-between py-2 border-b border-[#F8F7F4]">
              <span className="text-[13px] text-[#706B66]">{row.label}</span>
              <span className="text-[13px] font-medium text-[#201D1B]">{row.value} {row.unit}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
