import { useState } from 'react';

const CAT_CONFIG = {
  liquid: { color: '#93C5FD', label: 'Liquid base'  },
  fat:    { color: '#FCD34D', label: 'Dairy & fat'  },
  sugar:  { color: '#F9A8D4', label: 'Sweeteners'   },
  other:  { color: '#CBD5E1', label: 'Other solids' },
};
const CAT_ORDER = ['liquid', 'fat', 'sugar', 'other'];

const PINT_SIZES = [
  { id: 'standard', label: 'Standard', ml: 473  },
  { id: 'deluxe',   label: 'Deluxe',   ml: 710  },
];

function getStatus(totalVol, maxVol) {
  const pct = totalVol / maxVol;
  if (pct > 1.00) return { label: `${Math.round(totalVol - maxVol)} ml over the fill line`, color: '#D95061', bg: '#FEF2F2', icon: '⚠️' };
  if (pct > 0.92) return { label: `${Math.round(maxVol - totalVol)} ml remaining — close to limit`, color: '#D97706', bg: '#FFFBEB', icon: '🟡' };
  if (pct < 0.40) return { label: `Pint is only ${Math.round(pct * 100)}% full`, color: '#706B66', bg: '#F8F7F4', icon: 'ℹ️' };
  return { label: `Good fit — ${Math.round(maxVol - totalVol)} ml remaining`, color: '#065F46', bg: '#ECFDF5', icon: '✓' };
}

export default function PintBalanceCard({ ingredients, pintSize, onPintSizeChange }) {
  const [expanded, setExpanded] = useState(false);
  const maxVol = PINT_SIZES.find(p => p.id === pintSize)?.ml || 473;

  const grouped = { liquid: 0, fat: 0, sugar: 0, other: 0 };
  ingredients.forEach(ing => {
    const cat = CAT_ORDER.includes(ing.category) ? ing.category : 'other';
    grouped[cat] += Number(ing.volume) || 0;
  });
  const totalVol = Object.values(grouped).reduce((a, b) => a + b, 0);
  const fillPct  = Math.min(totalVol / maxVol, 1);
  const status   = getStatus(totalVol, maxVol);

  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #E4E0DB' }}>
      {/* Compact header — div, not button: it contains its own nested
          size-picker button, and nested <button>s are invalid HTML that
          some engines (incl. iOS WebKit) handle unreliably for taps. */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded(e => !e)}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded(ex => !ex); } }}
        className="w-full px-4 py-4 flex items-center gap-3 active:bg-[#F8F7F4] cursor-pointer"
      >
        <div className="flex-1 text-left">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[13px] font-semibold text-[#201D1B]">Pint balance</span>
            {/* Size picker */}
            <button
              onClick={e => { e.stopPropagation(); onPintSizeChange(pintSize === 'standard' ? 'deluxe' : 'standard'); }}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F1EFEB] text-[10px] font-medium text-[#706B66] active:scale-95"
            >
              {PINT_SIZES.find(p => p.id === pintSize)?.label} {maxVol} ml ▾
            </button>
          </div>
          <p className="text-[12px]" style={{ color: status.color }}>{status.icon} {status.label}</p>
        </div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A29D97" strokeWidth="2" strokeLinecap="round"
          style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </div>

      {/* Capacity bar */}
      <div className="px-4 pb-3">
        <div className="flex h-2 rounded-full overflow-hidden bg-[#F1EFEB] gap-0.5">
          {CAT_ORDER.filter(c => grouped[c] > 0).map(cat => (
            <div key={cat} className="h-full transition-all duration-500"
              style={{ width: `${(grouped[cat] / maxVol) * 100}%`, backgroundColor: CAT_CONFIG[cat].color, borderRadius: '4px' }} />
          ))}
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-[#A29D97]">{Math.round(totalVol)} ml</span>
          <span className="text-[10px] text-[#A29D97]">{maxVol} ml</span>
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-[#F1EFEB] px-4 py-3 anim-fade-in">
          <div className="flex flex-col gap-2">
            {CAT_ORDER.filter(cat => grouped[cat] > 0).map(cat => (
              <div key={cat} className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: CAT_CONFIG[cat].color }} />
                <span className="text-[12px] text-[#706B66] flex-1">{CAT_CONFIG[cat].label}</span>
                <span className="text-[12px] font-medium text-[#201D1B]">{Math.round(grouped[cat])} ml</span>
                <span className="text-[11px] text-[#A29D97] w-8 text-right">{Math.round((grouped[cat] / maxVol) * 100)}%</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-[#A29D97] mt-3 leading-snug">
            Volumes are estimated from ingredient density and may vary by brand and preparation.
          </p>
        </div>
      )}
    </div>
  );
}
