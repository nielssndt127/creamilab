import { useRef, useState } from 'react';
import { detectFamily, withAlpha } from '../utils/flavorFamily';
import { getFreezerPints, getReadyStatus } from '../utils/freezer';

const SETUP_TIPS = [
  { emoji: '🧊', title: 'Freeze for 24 hours',       body: 'Fill the pint base, then freeze flat for at least 24 h — 12 h minimum. Never freeze a pint that\'s more than ¾ full.' },
  { emoji: '💧', title: 'Liquid base is essential',  body: 'You need enough liquid (milk, cream, juice) to reach the fill line. Too dry = motor strain and poor texture.' },
  { emoji: '🍬', title: 'Always add a sweetener',    body: 'Sugar, honey, maple syrup, or a sugar-free alternative. Sweeteners lower the freezing point and make ice cream scoopable.' },
  { emoji: '🔄', title: 'Re-spin for creamier results', body: 'After the first spin, press Re-spin 1-2 times. Each pass makes the texture smoother and more ice-cream-like.' },
  { emoji: '🍦', title: 'Match mode to your mix',   body: 'Ice Cream: cream base. Sorbet: fruit + juice. Lite Ice Cream: lower fat. Gelato: less air, denser. Smoothie Bowl: thick & soft.' },
  { emoji: '🌡️', title: 'Let it temper first',      body: 'Take the frozen pint out of the freezer 5 minutes before spinning. Helps the machine process it without grinding.' },
];

function SetupGuideModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[390px] rounded-t-[32px] bg-[#FAF8F5] anim-fade-up overflow-hidden"
        style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom, 32px))' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#2C2523]/12" />
        </div>

        <div className="px-6 pt-2 pb-4">
          <p className="text-[20px] font-black text-[#2C2523]">Ninja Creami Setup Guide</p>
          <p className="text-[12px] font-semibold text-[#2C2523]/40 mt-0.5">6 tips for perfect results every time</p>
        </div>

        <div className="overflow-y-auto max-h-[65vh] px-6 pb-2 flex flex-col gap-3">
          {SETUP_TIPS.map((tip, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl px-4 py-4 flex gap-4 items-start"
              style={{ boxShadow: '0 2px 12px rgba(44,37,35,0.06)' }}
            >
              <span className="text-[26px] leading-none flex-shrink-0 mt-0.5">{tip.emoji}</span>
              <div>
                <p className="text-[13px] font-black text-[#2C2523] mb-1">{tip.title}</p>
                <p className="text-[12px] font-semibold text-[#2C2523]/50 leading-snug">{tip.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 pt-4">
          <button
            onClick={onClose}
            className="w-full py-4 rounded-full bg-[#2C2523] text-white text-[14px] font-black active:scale-95 transition-transform"
          >
            Got it 🍦
          </button>
        </div>
      </div>
    </div>
  );
}

const FILTERS = [
  { id: 'for-you',      label: '⭐ For You' },
  { id: 'high-protein', label: '💪 High Protein' },
  { id: 'low-cal',      label: '🥗 Low Cal' },
  { id: 'fruity',       label: '🍓 Fruity' },
];

const ALL_INSPIRATIONS = [
  { label: 'Matcha Oreo',           tags: ['for-you'] },
  { label: 'Espresso Brownie',      tags: ['for-you'] },
  { label: 'Mango Chilli',          tags: ['for-you', 'fruity', 'low-cal'] },
  { label: 'Strawberry Cheesecake', tags: ['for-you', 'fruity'] },
  { label: 'PB Banana Protein',     tags: ['for-you', 'high-protein'] },
  { label: 'Pistachio Rose',        tags: ['for-you'] },
  { label: 'Vanilla Protein',       tags: ['high-protein', 'low-cal'] },
  { label: 'Chocolate Protein',     tags: ['high-protein'] },
  { label: 'PB Chocolate',          tags: ['high-protein'] },
  { label: 'Mango Sorbet',          tags: ['fruity', 'low-cal'] },
  { label: 'Strawberry Sorbet',     tags: ['fruity', 'low-cal'] },
  { label: 'Coconut Lime',          tags: ['fruity', 'low-cal'] },
  { label: 'Raspberry Lemon',       tags: ['fruity', 'low-cal'] },
];

const TRENDING = [
  { flavor: 'Cherry Cheesecake',  mode: 'Ice Cream',      emoji: '🍒' },
  { flavor: 'Matcha Oreo',        mode: 'Ice Cream',      emoji: '🍵' },
  { flavor: 'Espresso Brownie',   mode: 'Gelato',         emoji: '☕' },
  { flavor: 'Mango Chilli',       mode: 'Sorbet',         emoji: '🥭' },
  { flavor: 'PB Banana Protein',  mode: 'Lite Ice Cream', emoji: '💪' },
  { flavor: 'Pistachio Rose',     mode: 'Gelato',         emoji: '🫘' },
];

export default function WelcomeScreen({
  flavorInput, setFlavorInput, onNext, onFreezerOpen,
  fridgeItems, setFridgeItems, avoidItems, setAvoidItems,
}) {
  const inputRef = useRef(null);
  const [activeFilter, setActiveFilter]   = useState('for-you');
  const [showCustomise, setShowCustomise] = useState(false);
  const [showGuide, setShowGuide]         = useState(false);

  const freezerPints = getFreezerPints();
  const readyCount   = freezerPints.filter(p => getReadyStatus(p).isReady).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (flavorInput.trim()) onNext();
  };

  const pickFlavor = (label) => {
    setFlavorInput(label);
    setTimeout(() => onNext(), 80);
  };

  const visibleInspirations = ALL_INSPIRATIONS.filter(i => i.tags.includes(activeFilter));

  const hasCustomise = (fridgeItems?.trim() || avoidItems?.trim());

  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF8F5]"
      style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom, 32px))' }}
    >
      {/* ── Hero ── */}
      <div
        className="px-6 anim-fade-up"
        style={{
          paddingTop: 'max(64px, env(safe-area-inset-top, 64px))',
          paddingBottom: '24px',
          background: 'linear-gradient(165deg, #FFF4EE 0%, #FAF8F5 55%)',
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-black tracking-[0.28em] text-[#FF6B6B] uppercase mb-3">
              ninja creami ✦
            </p>
            <h1 className="text-[46px] font-black text-[#2C2523] tracking-tight leading-[0.95] select-none">
              creami<span style={{ color: '#FF6B6B' }}>lab</span>
            </h1>
            <p className="text-[14px] text-[#2C2523]/40 font-bold mt-2 leading-snug">
              Your personal frozen dessert lab.<br />What are we making today?
            </p>
          </div>

          {/* Freezer shortcut badge */}
          <button
            onClick={onFreezerOpen}
            className="relative flex flex-col items-center gap-0.5 mt-1 active:scale-90 transition-transform"
          >
            <div className="w-11 h-11 rounded-2xl bg-white shadow-sm border border-[#EEE] flex items-center justify-center text-xl">
              ❄️
            </div>
            {freezerPints.length > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white text-[9px] font-black flex items-center justify-center"
                style={{ backgroundColor: readyCount > 0 ? '#34D399' : '#93C5FD' }}
              >
                {freezerPints.length}
              </span>
            )}
            <span className="text-[9px] font-black text-[#2C2523]/35">Freezer</span>
          </button>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto scroll-ios">

        {/* Search + CTA */}
        <div className="px-5 pb-4 anim-fade-up" style={{ animationDelay: '60ms' }}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div
              className="bg-white rounded-2xl px-4 py-3.5 flex items-center gap-3"
              style={{ boxShadow: '0 4px 24px rgba(44,37,35,0.08)' }}
              onClick={() => inputRef.current?.focus()}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2C2523" strokeWidth="2.2" strokeLinecap="round" opacity="0.28">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={flavorInput}
                onChange={e => setFlavorInput(e.target.value)}
                placeholder="e.g. Matcha Oreo, Mango Chilli..."
                className="flex-1 text-[15px] font-bold text-[#2C2523] placeholder:text-[#2C2523]/22 bg-transparent border-none outline-none"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
              {flavorInput && (
                <button type="button" onClick={() => { setFlavorInput(''); inputRef.current?.focus(); }}
                  className="w-5 h-5 flex items-center justify-center rounded-full bg-[#F0EDE8] active:scale-90">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#2C2523" strokeWidth="3.5" strokeLinecap="round">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              )}
            </div>

            <button
              type="submit"
              className="w-full text-white font-black text-[15px] py-[17px] rounded-full active:scale-95 transition-all duration-200"
              style={{
                backgroundColor: '#FF6B6B',
                boxShadow: '0 10px 28px rgba(255,107,107,0.38)',
                opacity: flavorInput.trim() ? 1 : 0.55,
              }}
            >
              Create New Recipe ✨
            </button>
          </form>

          {/* Customise toggle */}
          <button
            onClick={() => setShowCustomise(v => !v)}
            className="mt-3 flex items-center gap-2 text-[12px] font-black active:opacity-60 transition-opacity"
            style={{ color: hasCustomise ? '#FF6B6B' : 'rgba(44,37,35,0.38)' }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M4 6h16M4 12h10M4 18h6"/>
            </svg>
            {hasCustomise ? '✓ Customised' : 'Customise'} — use what I have / avoid ingredients
          </button>

          {showCustomise && (
            <div className="mt-3 bg-white rounded-2xl p-4 border border-[#E8E4DE] anim-fade-up" style={{ boxShadow: '0 2px 12px rgba(44,37,35,0.06)' }}>
              <div className="mb-3">
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#2C2523]/40 mb-1.5">🧊 I have in my fridge</label>
                <input
                  type="text"
                  value={fridgeItems}
                  onChange={e => setFridgeItems(e.target.value)}
                  placeholder="e.g. oat milk, Greek yogurt, frozen mango…"
                  className="w-full bg-[#FAF8F5] rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#2C2523] placeholder:text-[#2C2523]/28 border border-[#E8E4DE] outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#2C2523]/40 mb-1.5">🚫 Avoid (allergies / preferences)</label>
                <input
                  type="text"
                  value={avoidItems}
                  onChange={e => setAvoidItems(e.target.value)}
                  placeholder="e.g. nuts, dairy, gluten…"
                  className="w-full bg-[#FAF8F5] rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#2C2523] placeholder:text-[#2C2523]/28 border border-[#E8E4DE] outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Trending carousel ── */}
        <div className="mb-5 anim-fade-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between px-5 mb-3">
            <p className="text-[14px] font-black text-[#2C2523]">Popular right now</p>
            <span className="text-[12px] font-black text-[#FF6B6B]">See all</span>
          </div>
          <div className="flex gap-3 overflow-x-auto scroll-ios pl-5 pr-2 pb-1" style={{ scrollbarWidth: 'none' }}>
            {TRENDING.map((item, i) => {
              const fam = detectFamily(item.flavor);
              return (
                <button
                  key={item.flavor}
                  onClick={() => pickFlavor(item.flavor)}
                  className="flex-shrink-0 w-40 rounded-3xl p-4 text-left active:scale-95 transition-transform anim-fade-up"
                  style={{
                    animationDelay: `${120 + i * 40}ms`,
                    backgroundColor: fam.cardBg,
                    boxShadow: `0 4px 16px ${withAlpha(fam.accent, 0.15)}`,
                  }}
                >
                  <span className="text-[30px] leading-none block mb-3">{item.emoji}</span>
                  <p className="text-[13px] font-black text-[#2C2523] leading-tight mb-2">{item.flavor}</p>
                  <span
                    className="text-[10px] font-black px-2 py-1 rounded-full"
                    style={{ backgroundColor: withAlpha(fam.accent, 0.15), color: fam.accent }}
                  >
                    {item.mode}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Filter chips ── */}
        <div className="px-5 mb-3 anim-fade-up" style={{ animationDelay: '180ms' }}>
          <div className="flex gap-2 overflow-x-auto scroll-ios pb-1" style={{ scrollbarWidth: 'none' }}>
            {FILTERS.map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className="flex-shrink-0 px-4 py-2 rounded-full text-[12px] font-black transition-all duration-150 active:scale-95"
                style={activeFilter === f.id
                  ? { backgroundColor: '#2C2523', color: '#FAF8F5' }
                  : { backgroundColor: 'white', color: 'rgba(44,37,35,0.50)', boxShadow: '0 1px 6px rgba(44,37,35,0.08)' }
                }
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Filtered inspiration chips ── */}
        <div className="px-5 pb-5 anim-fade-up" style={{ animationDelay: '220ms' }}>
          <div className="flex flex-wrap gap-2">
            {visibleInspirations.map(idea => {
              const fam = detectFamily(idea.label);
              return (
                <button
                  key={idea.label}
                  onClick={() => pickFlavor(idea.label)}
                  className="px-4 py-2 rounded-full text-[12px] font-black active:scale-95 transition-all duration-150"
                  style={{
                    backgroundColor: fam.cardBg,
                    color: fam.accent,
                    border: `1.5px solid ${withAlpha(fam.accent, 0.18)}`,
                  }}
                >
                  {idea.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Setup guide banner ── */}
        <div className="mx-5 mb-6 anim-fade-up" style={{ animationDelay: '260ms' }}>
          <button
            onClick={() => setShowGuide(true)}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl active:scale-[0.98] transition-transform text-left"
            style={{ backgroundColor: '#EEF4FF' }}
          >
            <span className="text-2xl flex-shrink-0">🧊</span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-black text-[#2C2523]">Get perfect Ninja Creami results</p>
              <p className="text-[11px] text-[#2C2523]/45 font-semibold mt-0.5">Follow our setup guide step-by-step.</p>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5F8BFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </button>
        </div>

      </div>

      {showGuide && <SetupGuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
}
