import { useState } from 'react';
import { detectFamily, withAlpha } from '../utils/flavorFamily';

const FILTERS = ['All', 'Saved', 'Recent'];

export default function LibraryScreen({ history, onLoad }) {
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState('All');

  const recipes = history.filter(r => {
    if (search && !r.flavor.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'Recent') {
      const daysSince = (Date.now() - new Date(r.savedAt).getTime()) / 86_400_000;
      if (daysSince > 7) return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-[#F8F7F4]">

      {/* Header */}
      <div
        className="px-5"
        style={{ paddingTop: 'max(56px, env(safe-area-inset-top, 56px))', paddingBottom: '8px' }}
      >
        <h1 className="text-[22px] font-bold text-[#201D1B] mb-4">Library</h1>

        {/* Search */}
        <div className="flex items-center gap-2.5 bg-white rounded-xl px-3.5 py-2.5 border border-[#E4E0DB]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A29D97" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search recipes…"
            className="flex-1 text-[14px] font-medium text-[#201D1B] placeholder:text-[#C5C0BB] bg-transparent outline-none"
          />
          {search && (
            <button onClick={() => setSearch('')} className="active:opacity-60">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#A29D97" strokeWidth="2.5" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 mt-3 pb-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all active:scale-95"
              style={filter === f
                ? { backgroundColor: '#201D1B', color: '#F8F7F4' }
                : { backgroundColor: '#F1EFEB', color: '#706B66' }
              }
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Recipe list */}
      <div className="flex-1 overflow-y-auto scroll-ios px-5 pb-28">
        {recipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#F1EFEB] flex items-center justify-center mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A29D97" strokeWidth="1.8" strokeLinecap="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <p className="text-[15px] font-semibold text-[#201D1B]">No saved recipes yet</p>
            <p className="text-[13px] text-[#706B66] mt-1 max-w-[220px] leading-snug">
              Recipes you save will appear here, organised and ready when you need them.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2 pt-2">
            {recipes.map((r, i) => {
              const fam = detectFamily(r.flavor);
              const modesStr = r.modes?.join(' · ') || '';
              const date = new Date(r.savedAt).toLocaleDateString('en', { month: 'short', day: 'numeric' });
              return (
                <button
                  key={r.id}
                  onClick={() => onLoad(r)}
                  className="w-full flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 text-left active:scale-[0.98] transition-transform"
                  style={{ border: '1px solid #E4E0DB' }}
                >
                  {/* Color swatch */}
                  <div
                    className="w-10 h-10 rounded-xl flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${withAlpha(fam.accent, 0.25)} 0%, ${withAlpha(fam.accent, 0.10)} 100%)` }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-[#201D1B] truncate">{r.flavor}</p>
                    <p className="text-[12px] text-[#A29D97] mt-0.5 truncate">{modesStr} · {Math.round(r.totalVol || 0)} ml</p>
                    {r.spinRating && (
                      <p className="text-[11px] mt-0.5" style={{ color: fam.accent }}>
                        {'★'.repeat(r.spinRating.stars)}{'☆'.repeat(5 - r.spinRating.stars)}
                        {r.spinRating.texture ? ` · ${r.spinRating.texture}` : ''}
                      </p>
                    )}
                  </div>
                  <p className="text-[11px] text-[#A29D97] flex-shrink-0">{date}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
