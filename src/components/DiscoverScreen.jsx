import { useRef, useState } from 'react';
import { detectFamily, withAlpha } from '../utils/flavorFamily';
import { getFreezerPints, getReadyStatus, formatTimeLeft } from '../utils/freezer';
import { getHistory } from '../utils/storage';
import { getSetupProgress } from './SetupGuideScreen';

const COLLECTIONS = [
  {
    id: 'high-protein',
    title: 'High-protein picks',
    recipes: [
      { name: 'PB Banana Protein',   mode: 'Lite Ice Cream', cal: 280, img: '/images/recipes/pb-banana.jpg' },
      { name: 'Chocolate Protein',   mode: 'Ice Cream',      cal: 310, img: '/images/recipes/chocolate-protein.jpg' },
      { name: 'Vanilla Protein',     mode: 'Lite Ice Cream', cal: 265, img: '/images/recipes/vanilla-protein.jpg' },
      { name: 'Strawberry Protein',  mode: 'Lite Ice Cream', cal: 255, img: '/images/recipes/strawberry-protein.jpg' },
    ],
  },
  {
    id: 'five-ingredient',
    title: 'Five ingredients or less',
    recipes: [
      { name: 'Mango Sorbet',        mode: 'Sorbet',         cal: 180, img: '/images/recipes/mango-sorbet.jpg' },
      { name: 'Strawberry Sorbet',   mode: 'Sorbet',         cal: 175, img: '/images/recipes/strawberry-sorbet.jpg' },
      { name: 'Coconut Lime',        mode: 'Sorbet',         cal: 200, img: '/images/recipes/coconut-lime.jpg' },
      { name: 'Lemon Sherbet',       mode: 'Sorbet',         cal: 190, img: '/images/recipes/lemon-sherbet.jpg' },
    ],
  },
  {
    id: 'dessert-shop',
    title: 'Dessert shop classics',
    recipes: [
      { name: 'Cherry Cheesecake',   mode: 'Ice Cream',      cal: 340, img: '/images/recipes/cherry-cheesecake.jpg' },
      { name: 'Matcha Oreo',         mode: 'Ice Cream',      cal: 360, img: '/images/recipes/matcha-oreo.jpg' },
      { name: 'Espresso Brownie',    mode: 'Gelato',         cal: 380, img: '/images/recipes/espresso-brownie.jpg' },
      { name: 'Pistachio Rose',      mode: 'Gelato',         cal: 355, img: '/images/recipes/pistachio-rose.jpg' },
    ],
  },
];

const IDEA_PROMPTS = [
  'Matcha Oreo ice cream',
  'Salted caramel pretzel',
  'Mango chili sorbet',
  'Pistachio rose gelato',
  'Brown butter banana',
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function RecipeCard({ recipe, onPick }) {
  const fam = detectFamily(recipe.name);
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <button
      onClick={() => onPick(recipe.name)}
      className="flex-shrink-0 w-44 rounded-2xl overflow-hidden text-left active:scale-[0.97] transition-transform"
      style={{ backgroundColor: fam.cardBg, border: `1px solid ${withAlpha(fam.accent, 0.12)}` }}
    >
      <div className="h-24 relative" style={imgFailed || !recipe.img ? { background: `linear-gradient(135deg, ${withAlpha(fam.accent, 0.18)} 0%, ${withAlpha(fam.accent, 0.06)} 100%)` } : {}}>
        {recipe.img && !imgFailed && (
          <img
            src={recipe.img}
            alt={recipe.name}
            className="w-full h-full object-cover"
            onError={() => setImgFailed(true)}
          />
        )}
        <span className="absolute bottom-2 right-2 text-[10px] font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: 'rgba(0,0,0,0.45)', color: 'white' }}>
          {recipe.mode}
        </span>
      </div>
      <div className="px-3 py-2.5">
        <p className="text-[13px] font-semibold text-[#201D1B] leading-snug">{recipe.name}</p>
        <p className="text-[11px] text-[#A29D97] mt-0.5">{recipe.cal} kcal</p>
      </div>
    </button>
  );
}

function ContinueCard({ pint, onNavigateFreezer }) {
  const status = getReadyStatus(pint);
  return (
    <button
      onClick={onNavigateFreezer}
      className="w-full flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 text-left active:scale-[0.98] transition-transform"
      style={{ border: '1px solid #E4E0DB' }}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ backgroundColor: status.isReady ? '#D1FAE5' : '#EFF6FF' }}>
        {status.isReady ? '✅' : '❄️'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-[#201D1B] truncate">{pint.flavor}</p>
        <p className="text-[12px] text-[#706B66] mt-0.5">
          {status.isReady ? 'Ready to spin' : `Freezing · ${formatTimeLeft(status.hoursLeft)}`}
        </p>
      </div>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A29D97" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18l6-6-6-6"/>
      </svg>
    </button>
  );
}

const TOTAL_STEPS = 4;

function SetupGuideCard({ onDismiss, onStart }) {
  const { completed } = getSetupProgress();
  const doneCount = completed.length;
  const allDone = doneCount >= TOTAL_STEPS;
  const pct = (doneCount / TOTAL_STEPS) * 100;

  if (allDone) return null;

  return (
    <div className="bg-white rounded-2xl px-4 py-4" style={{ border: '1px solid #E4E0DB' }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-[13px] font-semibold text-[#201D1B]">Set up your Creami</p>
          <p className="text-[12px] text-[#706B66] mt-0.5">Follow our setup guide for perfect results every time.</p>
          <div className="mt-3 h-1 rounded-full bg-[#F1EFEB] overflow-hidden">
            <div className="h-full rounded-full bg-[#F26372] transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-[10px] text-[#A29D97] mt-1.5">{doneCount} of {TOTAL_STEPS} steps complete</p>
        </div>
        <button onClick={onDismiss} className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-[#F1EFEB] active:opacity-60">
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#706B66" strokeWidth="3" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <button onClick={onStart} className="mt-3 text-[12px] font-semibold text-[#F26372] active:opacity-60">
        {doneCount > 0 ? 'Continue setup →' : 'Start setup →'}
      </button>
    </div>
  );
}

export default function DiscoverScreen({
  flavorInput, setFlavorInput, onCreateRecipe, onNavigateFreezer, onNavigateProfile, onNavigateSetup,
  fridgeItems, setFridgeItems, avoidItems, setAvoidItems,
}) {
  const inputRef = useRef(null);
  const fridgeInputRef = useRef(null);
  const [showCustomise, setShowCustomise]   = useState(false);
  const [showGuide, setShowGuide]           = useState(true);
  const [guideDismissed, setGuideDismissed] = useState(false);

  const freezerPints = getFreezerPints();
  const activePints  = freezerPints.slice(0, 2);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (flavorInput.trim()) onCreateRecipe(flavorInput.trim());
  };

  const pickFlavor = (name) => {
    setFlavorInput(name);
    setTimeout(() => onCreateRecipe(name), 60);
  };

  const pickIdea = () => {
    const idea = IDEA_PROMPTS[Math.floor(Math.random() * IDEA_PROMPTS.length)];
    pickFlavor(idea);
  };

  const openFromIngredients = () => {
    setShowCustomise(true);
    setTimeout(() => fridgeInputRef.current?.focus(), 60);
  };

  const hasCustomise = fridgeItems?.trim() || avoidItems?.trim();

  return (
    <div className="flex flex-col h-full bg-[#F8F7F4]">

      {/* Top nav */}
      <div
        className="flex items-center justify-between px-5"
        style={{ paddingTop: 'max(56px, env(safe-area-inset-top, 56px))', paddingBottom: '4px' }}
      >
        <div>
          <p className="text-[12px] text-[#A29D97] font-medium">{getGreeting()}</p>
          <h1 className="text-[22px] font-bold text-[#201D1B] leading-tight">What are we making?</h1>
        </div>
        <button
          onClick={onNavigateProfile}
          className="w-9 h-9 rounded-full bg-white border border-[#E4E0DB] flex items-center justify-center active:scale-90"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#706B66" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
          </svg>
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto scroll-ios pb-28">

        {/* Creation module */}
        <div className="px-5 pt-5 pb-4 anim-fade-up">
          <div className="bg-white rounded-[20px] p-4" style={{ border: '1px solid #E4E0DB' }}>
            <div className="flex items-center gap-2 mb-1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F26372" strokeWidth="2" strokeLinecap="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              <span className="text-[11px] font-semibold text-[#F26372]">Create with CreamiLab</span>
            </div>
            <p className="text-[12px] text-[#A29D97] mb-3">Describe a flavour, diet or ingredient.</p>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={flavorInput}
                onChange={e => setFlavorInput(e.target.value)}
                placeholder="e.g. High-protein pistachio ice cream"
                className="flex-1 text-[14px] font-medium text-[#201D1B] placeholder:text-[#C5C0BB] bg-[#F8F7F4] rounded-xl px-3.5 py-2.5 border border-[#E4E0DB] outline-none"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 active:scale-90"
                style={{ backgroundColor: flavorInput.trim() ? '#F26372' : '#E4E0DB' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
            </form>

            {/* Shortcuts */}
            <div className="flex gap-2 mt-3 flex-wrap">
              <button onClick={pickIdea}
                className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-[#F1EFEB] text-[#706B66] active:scale-95">
                From an idea
              </button>
              <button onClick={openFromIngredients}
                className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-[#F1EFEB] text-[#706B66] active:scale-95">
                From ingredients
              </button>
              <button
                onClick={() => setShowCustomise(v => !v)}
                className="px-3 py-1.5 rounded-full text-[11px] font-medium active:scale-95 transition-all flex items-center gap-1"
                style={{
                  backgroundColor: hasCustomise ? '#FCE8EB' : '#F1EFEB',
                  color: hasCustomise ? '#F26372' : '#706B66',
                  border: hasCustomise ? '1px solid #F9B9C0' : '1px solid transparent',
                }}>
                {hasCustomise ? '✓ Customised' : 'Customise'}
              </button>
            </div>

            {/* Customise panel */}
            {showCustomise && (
              <div className="mt-3 pt-3 border-t border-[#F1EFEB] anim-fade-up flex flex-col gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-[#A29D97] uppercase tracking-wide block mb-1">I have in my fridge</label>
                  <input type="text" ref={fridgeInputRef} value={fridgeItems} onChange={e => setFridgeItems(e.target.value)}
                    placeholder="oat milk, Greek yogurt, frozen mango…"
                    className="w-full bg-[#F8F7F4] rounded-xl px-3 py-2 text-[13px] text-[#201D1B] placeholder:text-[#C5C0BB] border border-[#E4E0DB] outline-none" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-[#A29D97] uppercase tracking-wide block mb-1">Avoid</label>
                  <input type="text" value={avoidItems} onChange={e => setAvoidItems(e.target.value)}
                    placeholder="nuts, dairy, gluten…"
                    className="w-full bg-[#F8F7F4] rounded-xl px-3 py-2 text-[13px] text-[#201D1B] placeholder:text-[#C5C0BB] border border-[#E4E0DB] outline-none" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Continue section */}
        {activePints.length > 0 && (
          <div className="px-5 mb-5 anim-fade-up" style={{ animationDelay: '40ms' }}>
            <p className="text-[11px] font-semibold text-[#A29D97] uppercase tracking-wide mb-2">Continue</p>
            <div className="flex flex-col gap-2">
              {activePints.map(pint => (
                <ContinueCard key={pint.id} pint={pint} onNavigateFreezer={onNavigateFreezer} />
              ))}
            </div>
          </div>
        )}

        {/* Collections */}
        {COLLECTIONS.map((col, ci) => (
          <div key={col.id} className="mb-6 anim-fade-up" style={{ animationDelay: `${60 + ci * 40}ms` }}>
            <div className="flex items-center justify-between px-5 mb-3">
              <p className="text-[15px] font-semibold text-[#201D1B]">{col.title}</p>
            </div>
            <div className="flex gap-3 overflow-x-auto pl-5 pr-3 pb-1" style={{ scrollbarWidth: 'none' }}>
              {col.recipes.map(r => (
                <RecipeCard key={r.name} recipe={r} onPick={pickFlavor} />
              ))}
            </div>
          </div>
        ))}

        {/* Setup guide */}
        {!guideDismissed && (
          <div className="px-5 mb-5 anim-fade-up" style={{ animationDelay: '160ms' }}>
            <SetupGuideCard onDismiss={() => setGuideDismissed(true)} onStart={onNavigateSetup} />
          </div>
        )}

      </div>
    </div>
  );
}
