import { useState, useEffect } from 'react';
import NutritionPanel from './NutritionPanel';
import PintBalanceCard from './PintBalanceCard';
import SpinRatingModal from './SpinRatingModal';
import { getDefaultIngredients } from '../utils/mockParser';
import { generateRecipe } from '../utils/openai';
import { getFreezeTip, calculateNutrition } from '../utils/nutrition';
import { detectFamily, withAlpha } from '../utils/flavorFamily';
import { generateFlavorImage } from '../utils/imageGen';
import { buildShareCard } from '../utils/shareCard';
import { getIngredientIcon } from '../utils/ingredientIcon';
import { onRecipeSaved } from '../utils/reviewPrompt';
import { detectTags } from '../utils/allergenDetect';
import { addToFreezer } from '../utils/freezer';
import { saveSpinRating } from '../utils/storage';

const CATS = ['liquid', 'fat', 'sugar', 'other'];

let _uid = 1;
const uid = () => `new_${Date.now()}_${_uid++}`;

const REMIX_OPTIONS = [
  { id: 'protein',  label: 'Make it higher protein', prompt: 'high protein version, add protein powder, keep it tasty' },
  { id: 'lighter',  label: 'Reduce calories',        prompt: 'lower calorie version, reduce fat and sugar' },
  { id: 'vegan',    label: 'Make dairy-free',        prompt: 'fully vegan version, replace all dairy with plant-based alternatives' },
  { id: 'indulge',  label: 'More indulgent',         prompt: 'richer, more decadent version with extra mix-ins' },
  { id: 'fruity',   label: 'Boost the fruit',        prompt: 'boost the fruit content, make it more refreshing and fruity' },
];

function LoadingSkeleton({ flavor, family }) {
  const accent = family?.accent || '#F26372';
  return (
    <div className="min-h-screen bg-[#F8F7F4]">
      {/* Status banner */}
      <div className="px-5 pt-16 pb-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: `${accent} transparent ${accent} ${accent}` }} />
          <p className="text-[13px] font-medium text-[#706B66]">Creating your recipe…</p>
        </div>
        <div className="skeleton h-8 w-3/4 mb-2" />
        <div className="skeleton h-5 w-1/3 mb-6" />
        {/* Skeleton ingredient rows */}
        {[1,2,3,4].map(i => (
          <div key={i} className="flex items-center gap-3 mb-3">
            <div className="skeleton w-8 h-8 rounded-xl" />
            <div className="flex-1">
              <div className="skeleton h-4 w-32 mb-1" />
              <div className="skeleton h-3 w-16" />
            </div>
            <div className="skeleton h-4 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RecipeBuilderScreen({
  flavorInput, selectedModes, onBack, onSave, history, onLoadFromHistory,
  preloadedIngredients, fridgeItems = '', avoidItems = '', dietaryPrefs = '',
  defaultPintSize = 'standard',
}) {
  const hasPreload = !!preloadedIngredients;
  const family     = detectFamily(flavorInput);

  const [loading, setLoading]             = useState(!hasPreload && !!flavorInput);
  const [error, setError]                 = useState(null);
  const [tip, setTip]                     = useState(null);
  const [ingredients, setIngs]            = useState(() => preloadedIngredients || getDefaultIngredients());
  const [pintSize, setPintSize]           = useState(defaultPintSize);
  const [editMode, setEditMode]           = useState(false);
  const [addOpen, setAddOpen]             = useState(false);
  const [newIng, setNewIng]               = useState({ name: '', volume: '', unit: 'ml', category: 'liquid' });
  const [activeTab, setActiveTab]         = useState('ingredients');
  const [savedId, setSavedId]             = useState(null);
  const [savedFlash, setSavedFlash]       = useState(false);
  const [shareLoading, setShareLoading]   = useState(false);
  const [shareFlash, setShareFlash]       = useState(false);
  const [remixOpen, setRemixOpen]         = useState(false);
  const [remixLoading, setRemixLoading]   = useState(false);
  const [showSpinRating, setShowSpinRating] = useState(false);
  const [frozenFlash, setFrozenFlash]     = useState(false);

  const freezeTip = getFreezeTip(selectedModes);

  const doGenerate = () => {
    setLoading(true); setError(null);
    generateRecipe(flavorInput, selectedModes, { fridgeItems, avoidItems, dietaryPrefs })
      .then(({ ingredients: ings, tip: t }) => { setIngs(ings); setTip(t); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  };

  useEffect(() => {
    if (!hasPreload && flavorInput) doGenerate();
  }, []);

  const handleRemix = (option) => {
    setRemixOpen(false); setRemixLoading(true);
    generateRecipe(`${flavorInput} — ${option.prompt}`, selectedModes, { fridgeItems, avoidItems, dietaryPrefs })
      .then(({ ingredients: ings, tip: t }) => { setIngs(ings); setTip(t); setRemixLoading(false); })
      .catch(err => { setError(err.message); setRemixLoading(false); });
  };

  const maxVol    = pintSize === 'deluxe' ? 710 : 473;
  const totalVol  = ingredients.reduce((s, i) => s + (Number(i.volume) || 0), 0);
  const isOver    = totalVol > maxVol;

  const setVol = (id, vol) => setIngs(prev => prev.map(i => i.id === id ? { ...i, volume: Math.max(0, vol) } : i));
  const remove = (id)      => setIngs(prev => prev.filter(i => i.id !== id));

  const addIngredient = () => {
    if (!newIng.name.trim() || !newIng.volume) return;
    setIngs(prev => [...prev, { ...newIng, volume: Number(newIng.volume), id: uid() }]);
    setNewIng({ name: '', volume: '', unit: 'ml', category: 'liquid' });
    setAddOpen(false);
  };

  const handleSave = () => {
    const id = Date.now();
    onSave({ id, flavor: flavorInput || 'Custom recipe', modes: [...selectedModes], ingredients, totalVol, pintSize });
    setSavedId(id);
    setSavedFlash(true);
    setTimeout(() => { setSavedFlash(false); setShowSpinRating(true); }, 1000);
    onRecipeSaved();
  };

  const handleSpinSave = ({ stars, texture, note }) => {
    if (savedId) saveSpinRating(savedId, { stars, texture, note });
    setShowSpinRating(false);
  };

  const handleAddToFreezer = () => {
    addToFreezer({ flavor: flavorInput || 'Custom recipe', modes: [...selectedModes], readyHours: freezeTip?.min || 24 });
    setFrozenFlash(true);
    setTimeout(() => setFrozenFlash(false), 2200);
  };

  const handleShare = async () => {
    if (shareLoading) return;
    setShareLoading(true);
    const modeLabels = [...selectedModes].map(m => m.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' '));
    try {
      const imageDataUrl = await generateFlavorImage(flavorInput || 'vanilla ice cream');
      const nutrition    = calculateNutrition(ingredients);
      const imageFile    = await buildShareCard({ flavorText: flavorInput || 'Custom recipe', modeLabels, calories: nutrition.total.cal, imageDataUrl });
      if (navigator.canShare?.({ files: [imageFile] })) {
        await navigator.share({ files: [imageFile], title: `${flavorInput} — CreamiLab` });
      } else {
        const url = URL.createObjectURL(imageFile);
        window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      }
    } catch {
      const text = [`🍦 ${flavorInput || 'Custom recipe'}`, 'Made with CreamiLab for Ninja Creami', '', ...ingredients.map(i => `• ${i.name}: ${Math.round(i.volume)}${i.unit}`)].join('\n');
      navigator.clipboard?.writeText(text);
      setShareFlash(true);
      setTimeout(() => setShareFlash(false), 2000);
    } finally {
      setShareLoading(false);
    }
  };

  const modeLabel = [...selectedModes].map(m => m.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')).join(', ');
  const nutrition = calculateNutrition(ingredients);
  const allergenTags = detectTags(ingredients, nutrition.total);

  if (loading || remixLoading) return <LoadingSkeleton flavor={flavorInput} family={family} />;

  return (
    <>
      <div className="min-h-screen flex flex-col bg-[#F8F7F4]">

        {/* Top nav */}
        <div
          className="flex items-center justify-between px-5"
          style={{ paddingTop: 'max(52px, env(safe-area-inset-top, 52px))', paddingBottom: '8px' }}
        >
          <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-[#E4E0DB] active:scale-90">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#201D1B" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>

          {/* Overflow menu */}
          <div className="relative">
            <button
              onClick={() => setRemixOpen(o => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E4E0DB] text-[12px] font-medium text-[#706B66] active:scale-95"
            >
              Adapt recipe
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#A29D97" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            {remixOpen && (
              <div className="absolute top-full right-0 mt-1 w-52 bg-white rounded-2xl overflow-hidden z-10 anim-fade-in" style={{ border: '1px solid #E4E0DB', boxShadow: '0 8px 24px rgba(0,0,0,0.10)' }}>
                {REMIX_OPTIONS.map(opt => (
                  <button key={opt.id} onClick={() => handleRemix(opt)}
                    className="w-full px-4 py-3 text-left text-[13px] text-[#201D1B] border-b border-[#F1EFEB] last:border-0 active:bg-[#F8F7F4]">
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recipe header */}
        <div className="px-5 pt-2 pb-4 anim-fade-up">
          <h2 className="text-[26px] font-bold text-[#201D1B] leading-tight">{flavorInput || 'Custom recipe'}</h2>

          {/* Metadata row */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="text-[12px] font-medium px-2.5 py-1 rounded-full bg-[#F1EFEB] text-[#706B66]">{modeLabel}</span>
            <span className="text-[12px] text-[#A29D97]">·</span>
            <span className="text-[12px] text-[#706B66]">{pintSize === 'deluxe' ? '710 ml pint' : '473 ml pint'}</span>
            {freezeTip && (
              <>
                <span className="text-[12px] text-[#A29D97]">·</span>
                <span className="text-[12px] text-[#706B66]">{freezeTip.min}h freeze</span>
              </>
            )}
            <span className="text-[12px] text-[#A29D97]">·</span>
            <span className="text-[12px] text-[#706B66]">{nutrition.perServing.cal} kcal/serving</span>
          </div>

          {/* Allergen tags */}
          {allergenTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {allergenTags.map(tag => (
                <span key={tag.label} className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: tag.bg, color: tag.color }}>
                  {tag.label}
                </span>
              ))}
            </div>
          )}

          {/* AI provenance */}
          <p className="text-[11px] text-[#A29D97] mt-2">AI-generated · Review ingredients before preparing</p>
        </div>

        {/* Segment tabs */}
        <div className="px-5 mb-3">
          <div className="flex gap-1 p-0.5 bg-[#F1EFEB] rounded-full">
            {['ingredients', 'nutrition', 'notes'].map(tab => (
              <button key={tab}
                onClick={() => setActiveTab(tab)}
                className="flex-1 py-2 rounded-full text-[12px] font-medium transition-all capitalize active:scale-95 flex items-center justify-center gap-1"
                style={activeTab === tab
                  ? { backgroundColor: '#FFFFFF', color: '#201D1B', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }
                  : { color: '#A29D97' }
                }>
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto scroll-ios px-5 pb-36">

          {/* Error state */}
          {error && (
            <div className="mb-4 px-4 py-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA]">
              <p className="text-[13px] font-semibold text-[#D95061]">Couldn't finish this recipe</p>
              <p className="text-[12px] text-[#706B66] mt-1">{error || 'Check your connection and try again.'}</p>
              <button onClick={doGenerate} className="mt-2 text-[12px] font-semibold text-[#F26372] active:opacity-60">Try again →</button>
            </div>
          )}

          {activeTab === 'ingredients' && (
            <>
              {/* AI tip */}
              {tip && (
                <div className="mb-3 flex gap-3 items-start bg-white rounded-2xl px-4 py-3" style={{ border: '1px solid #E4E0DB' }}>
                  <span className="text-base flex-shrink-0 mt-0.5">💡</span>
                  <p className="text-[12px] text-[#706B66] leading-snug">{tip}</p>
                </div>
              )}

              {/* Over-limit warning */}
              {isOver && (
                <div className="mb-3 px-4 py-3 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
                  <p className="text-[13px] font-semibold text-[#D97706]">{Math.round(totalVol - maxVol)} ml over the fill line</p>
                  <p className="text-[12px] text-[#706B66] mt-0.5">Reduce ingredient quantities before freezing.</p>
                </div>
              )}

              {/* Ingredient list header */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-[#A29D97] uppercase tracking-wide">Ingredients</span>
                <button onClick={() => setEditMode(e => !e)}
                  className="text-[12px] font-semibold active:opacity-60"
                  style={{ color: editMode ? '#F26372' : '#706B66' }}>
                  {editMode ? 'Done' : 'Edit'}
                </button>
              </div>

              {/* Ingredient rows */}
              <div className="bg-white rounded-2xl overflow-hidden mb-3" style={{ border: '1px solid #E4E0DB' }}>
                <div className="divide-y divide-[#F8F7F4]">
                  {ingredients.map((ing) => {
                    const icon = getIngredientIcon(ing.name, ing.category);
                    return (
                      <div key={ing.id} className="flex items-center gap-3 px-4 py-3.5">
                        <span className="text-xl flex-shrink-0 leading-none">{icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-medium text-[#201D1B] truncate">{ing.name}</p>
                          {editMode && (
                            <input
                              type="number"
                              inputMode="decimal"
                              value={ing.volume}
                              onChange={e => setVol(ing.id, Number(e.target.value))}
                              className="mt-1 w-20 text-[13px] font-medium text-[#201D1B] bg-[#F8F7F4] rounded-lg px-2 py-1 border border-[#E4E0DB] outline-none"
                            />
                          )}
                        </div>
                        <span className="text-[13px] font-medium text-[#706B66] tabular-nums">
                          {Math.round(ing.volume || 0)} {ing.unit}
                        </span>
                        {editMode && (
                          <button onClick={() => remove(ing.id)}
                            className="w-7 h-7 rounded-full flex items-center justify-center bg-[#FEF2F2] active:scale-90 flex-shrink-0 ml-1">
                            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#D95061" strokeWidth="3" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add ingredient */}
                {!addOpen ? (
                  <button onClick={() => setAddOpen(true)}
                    className="w-full px-4 py-3.5 text-left text-[13px] font-medium text-[#F26372] border-t border-[#F8F7F4] active:bg-[#F8F7F4]">
                    + Add ingredient
                  </button>
                ) : (
                  <div className="px-4 pt-4 pb-5 border-t border-[#F8F7F4] anim-fade-in">
                    <input type="text" placeholder="Ingredient name" value={newIng.name}
                      onChange={e => setNewIng(p => ({ ...p, name: e.target.value }))}
                      className="field mb-3" />
                    <div className="flex gap-2 mb-3">
                      <input type="number" inputMode="decimal" placeholder="Amount" value={newIng.volume}
                        onChange={e => setNewIng(p => ({ ...p, volume: e.target.value }))}
                        className="field flex-1" />
                      <select value={newIng.unit} onChange={e => setNewIng(p => ({ ...p, unit: e.target.value }))}
                        className="field w-20 flex-shrink-0">
                        {['ml', 'g', 'tsp', 'tbsp'].map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </div>
                    <div className="flex gap-1.5 mb-3">
                      {CATS.map(cat => (
                        <button key={cat} onClick={() => setNewIng(p => ({ ...p, category: cat }))}
                          className="flex-1 py-1.5 rounded-full text-[10px] font-medium capitalize transition-all"
                          style={newIng.category === cat
                            ? { backgroundColor: '#F26372', color: 'white' }
                            : { backgroundColor: '#F1EFEB', color: '#706B66' }
                          }>{cat}</button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setAddOpen(false)}
                        className="flex-1 py-2.5 rounded-full bg-[#F1EFEB] text-[13px] font-medium text-[#706B66]">Cancel</button>
                      <button onClick={addIngredient}
                        className="flex-1 py-2.5 rounded-full text-[13px] font-medium text-white"
                        style={{ backgroundColor: '#F26372' }}>Add</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Pint balance */}
              <PintBalanceCard ingredients={ingredients} pintSize={pintSize} onPintSizeChange={setPintSize} />
            </>
          )}

          {activeTab === 'nutrition' && (
            <NutritionPanel ingredients={ingredients} />
          )}

          {activeTab === 'notes' && (
            <div className="bg-white rounded-2xl px-4 py-4 mt-1" style={{ border: '1px solid #E4E0DB' }}>
              <p className="text-[13px] font-semibold text-[#201D1B] mb-3">Recipe history</p>
              {history.length === 0 ? (
                <p className="text-[13px] text-[#A29D97]">No previous versions yet.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {history.slice(0, 5).map(r => (
                    <button key={r.id} onClick={() => onLoadFromHistory?.(r)}
                      className="flex justify-between items-center py-3 border-b border-[#F8F7F4] last:border-0 active:opacity-60 text-left">
                      <div>
                        <p className="text-[13px] font-medium text-[#201D1B]">{r.flavor}</p>
                        <p className="text-[11px] text-[#A29D97]">{r.modes?.join(' · ')}</p>
                      </div>
                      <p className="text-[11px] text-[#A29D97]">
                        {new Date(r.savedAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom action bar */}
        <div
          className="fixed bottom-0 left-0 right-0 max-w-[390px] mx-auto px-5 pt-4 bg-[#F8F7F4] border-t border-[#E4E0DB]"
          style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom, 24px))' }}
        >
          {/* Freezer row */}
          <button onClick={handleAddToFreezer}
            className="w-full mb-2 py-2 rounded-full text-[12px] font-medium border transition-all active:scale-95"
            style={frozenFlash
              ? { backgroundColor: '#EFF6FF', color: '#3B82F6', borderColor: '#BFDBFE' }
              : { backgroundColor: 'transparent', color: '#A29D97', borderColor: '#E4E0DB' }
            }>
            {frozenFlash ? `❄️ Added to freezer!` : `❄️ Add to freezer${freezeTip ? ` · ${freezeTip.min}h` : ''}`}
          </button>

          <div className="flex gap-3">
            <button onClick={handleShare} disabled={shareLoading}
              className="flex-1 py-3.5 rounded-full text-[13px] font-semibold border transition-all active:scale-95"
              style={{ borderColor: '#E4E0DB', color: shareLoading ? '#A29D97' : '#706B66', backgroundColor: 'white' }}>
              {shareLoading ? 'Creating…' : shareFlash ? '✓ Copied' : '↑ Share'}
            </button>
            <button onClick={handleSave}
              className="flex-[2] py-3.5 rounded-full text-[14px] font-semibold text-white active:scale-95 transition-all"
              style={{
                backgroundColor: savedFlash ? '#059669' : isOver ? '#D97706' : '#F26372',
                boxShadow: `0 6px 20px rgba(242,99,114,0.28)`,
              }}>
              {savedFlash ? '✓ Saved' : isOver ? 'Save anyway' : 'Save to library'}
            </button>
          </div>
        </div>
      </div>

      {showSpinRating && (
        <SpinRatingModal
          flavor={flavorInput || 'Custom recipe'}
          onSave={handleSpinSave}
          onSkip={() => setShowSpinRating(false)}
        />
      )}
    </>
  );
}
