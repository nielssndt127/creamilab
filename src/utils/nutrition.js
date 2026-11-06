// Approximate nutrition per unit (ml or g) for common Ninja Creami ingredients.
// Values are estimates — not medical advice.
// Format: { cal, protein, fat, carbs } per unit (ml or g as used in recipes)

const NUTRITION_DB = {
  // Milks & liquids
  'whole milk':          { cal: 0.61, protein: 0.032, fat: 0.032, carbs: 0.047 },
  'oat milk':            { cal: 0.45, protein: 0.010, fat: 0.015, carbs: 0.070 },
  'almond milk':         { cal: 0.15, protein: 0.006, fat: 0.011, carbs: 0.015 },
  'coconut milk':        { cal: 1.80, protein: 0.018, fat: 0.190, carbs: 0.027 },
  'skim milk':           { cal: 0.35, protein: 0.034, fat: 0.002, carbs: 0.050 },
  'soy milk':            { cal: 0.40, protein: 0.033, fat: 0.018, carbs: 0.035 },
  'cold brew':           { cal: 0.05, protein: 0.001, fat: 0.000, carbs: 0.000 },
  'espresso':            { cal: 0.05, protein: 0.001, fat: 0.000, carbs: 0.000 },
  'water':               { cal: 0.00, protein: 0.000, fat: 0.000, carbs: 0.000 },
  'lemon juice':         { cal: 0.22, protein: 0.003, fat: 0.002, carbs: 0.069 },
  'orange juice':        { cal: 0.45, protein: 0.007, fat: 0.002, carbs: 0.104 },

  // Creams & fats
  'heavy cream':         { cal: 3.40, protein: 0.020, fat: 0.360, carbs: 0.029 },
  'cream cheese':        { cal: 3.42, protein: 0.060, fat: 0.340, carbs: 0.040 },
  'greek yogurt':        { cal: 1.00, protein: 0.090, fat: 0.050, carbs: 0.038 },
  'coconut cream':       { cal: 3.30, protein: 0.030, fat: 0.340, carbs: 0.060 },
  'peanut butter':       { cal: 5.90, protein: 0.250, fat: 0.500, carbs: 0.200 },
  'almond butter':       { cal: 6.10, protein: 0.210, fat: 0.550, carbs: 0.190 },
  'pistachio paste':     { cal: 5.70, protein: 0.210, fat: 0.450, carbs: 0.280 },
  'tahini':              { cal: 5.90, protein: 0.170, fat: 0.530, carbs: 0.210 },
  'cashew butter':       { cal: 5.80, protein: 0.170, fat: 0.460, carbs: 0.280 },

  // Sweeteners
  'cane sugar':          { cal: 3.87, protein: 0.000, fat: 0.000, carbs: 1.000 },
  'honey':               { cal: 3.04, protein: 0.003, fat: 0.000, carbs: 0.824 },
  'maple syrup':         { cal: 2.60, protein: 0.001, fat: 0.001, carbs: 0.670 },
  'agave':               { cal: 3.10, protein: 0.001, fat: 0.001, carbs: 0.760 },
  'monk fruit':          { cal: 0.00, protein: 0.000, fat: 0.000, carbs: 0.000 },
  'stevia':              { cal: 0.00, protein: 0.000, fat: 0.000, carbs: 0.000 },
  'erythritol':          { cal: 0.24, protein: 0.000, fat: 0.000, carbs: 1.000 },

  // Proteins & powders
  'protein powder':      { cal: 3.50, protein: 0.750, fat: 0.040, carbs: 0.080 },
  'vanilla protein':     { cal: 3.50, protein: 0.750, fat: 0.040, carbs: 0.080 },
  'chocolate protein':   { cal: 3.50, protein: 0.750, fat: 0.050, carbs: 0.100 },
  'collagen':            { cal: 3.60, protein: 0.900, fat: 0.000, carbs: 0.000 },

  // Fruits & purees
  'mango puree':         { cal: 0.65, protein: 0.005, fat: 0.004, carbs: 0.170 },
  'strawberry puree':    { cal: 0.30, protein: 0.006, fat: 0.003, carbs: 0.072 },
  'raspberry puree':     { cal: 0.26, protein: 0.012, fat: 0.006, carbs: 0.059 },
  'blueberry puree':     { cal: 0.57, protein: 0.007, fat: 0.003, carbs: 0.145 },
  'peach puree':         { cal: 0.39, protein: 0.009, fat: 0.003, carbs: 0.098 },
  'banana':              { cal: 0.89, protein: 0.011, fat: 0.003, carbs: 0.230 },
  'cherry':              { cal: 0.63, protein: 0.011, fat: 0.002, carbs: 0.160 },
  'passion fruit':       { cal: 0.97, protein: 0.020, fat: 0.007, carbs: 0.230 },

  // Flavourings & extras
  'cocoa powder':        { cal: 2.28, protein: 0.195, fat: 0.139, carbs: 0.579 },
  'matcha':              { cal: 3.00, protein: 0.160, fat: 0.050, carbs: 0.380 },
  'vanilla extract':     { cal: 2.88, protein: 0.001, fat: 0.006, carbs: 0.127 },
  'vanilla bean':        { cal: 2.88, protein: 0.001, fat: 0.006, carbs: 0.127 },
  'caramel sauce':       { cal: 3.10, protein: 0.011, fat: 0.080, carbs: 0.550 },
  'nutella':             { cal: 5.39, protein: 0.060, fat: 0.310, carbs: 0.578 },

  // Mix-ins
  'cookie':              { cal: 4.80, protein: 0.050, fat: 0.200, carbs: 0.700 },
  'brownie':             { cal: 3.90, protein: 0.045, fat: 0.170, carbs: 0.580 },
  'oreo':                { cal: 4.80, protein: 0.046, fat: 0.200, carbs: 0.710 },
  'granola':             { cal: 4.71, protein: 0.100, fat: 0.200, carbs: 0.640 },
  'sprinkles':           { cal: 3.90, protein: 0.000, fat: 0.040, carbs: 0.910 },
  'chocolate chip':      { cal: 4.88, protein: 0.060, fat: 0.240, carbs: 0.640 },
  'mix-in chunks':       { cal: 4.80, protein: 0.060, fat: 0.220, carbs: 0.680 },
};

// Fallback by category (per ml/g)
const CATEGORY_FALLBACK = {
  liquid: { cal: 0.50, protein: 0.02, fat: 0.02, carbs: 0.06 },
  fat:    { cal: 4.50, protein: 0.08, fat: 0.45, carbs: 0.05 },
  sugar:  { cal: 3.00, protein: 0.00, fat: 0.00, carbs: 0.80 },
  other:  { cal: 2.00, protein: 0.08, fat: 0.05, carbs: 0.30 },
};

function lookupIngredient(name) {
  const lower = name.toLowerCase();
  // Try direct keyword match
  for (const [key, vals] of Object.entries(NUTRITION_DB)) {
    if (lower.includes(key)) return vals;
  }
  return null;
}

export function calculateNutrition(ingredients, servings = 2) {
  let totals = { cal: 0, protein: 0, fat: 0, carbs: 0 };

  ingredients.forEach(ing => {
    const amount = Number(ing.volume) || 0;
    const lookup = lookupIngredient(ing.name);
    const perUnit = lookup || CATEGORY_FALLBACK[ing.category] || CATEGORY_FALLBACK.other;

    totals.cal     += perUnit.cal     * amount;
    totals.protein += perUnit.protein * amount;
    totals.fat     += perUnit.fat     * amount;
    totals.carbs   += perUnit.carbs   * amount;
  });

  return {
    total: {
      cal:     Math.round(totals.cal),
      protein: Math.round(totals.protein * 10) / 10,
      fat:     Math.round(totals.fat * 10) / 10,
      carbs:   Math.round(totals.carbs * 10) / 10,
    },
    perServing: {
      cal:     Math.round(totals.cal / servings),
      protein: Math.round((totals.protein / servings) * 10) / 10,
      fat:     Math.round((totals.fat / servings) * 10) / 10,
      carbs:   Math.round((totals.carbs / servings) * 10) / 10,
    },
    servings,
  };
}

export const FREEZE_TIMES = {
  'ice-cream':     { min: 24, tip: 'Freeze at least 24 h for a creamy scoop. Overnight is ideal.' },
  'sorbet':        { min: 24, tip: 'Freeze 24 h. Fresh fruit purées can ice up fast — check at 20 h.' },
  'gelato':        { min: 24, tip: 'Freeze 24–36 h. The denser base benefits from the extra time.' },
  'smoothie-bowl': { min: 12, tip: 'Freeze 12–24 h. Less freeze time keeps it spoonable.' },
  'frozen-yogurt': { min: 18, tip: 'Freeze 18–24 h. Yogurt bases firm up a touch slower than cream.' },
  'lite-ice-cream':{ min: 24, tip: 'Freeze 24 h. Low-fat mixes can be icy — don\'t skip the full freeze.' },
  'mix-in':        { min: 24, tip: 'Freeze 24 h before adding mix-ins and re-spinning.' },
};

export function getFreezeTip(modes) {
  const modeArr = [...modes];
  if (modeArr.length === 0) return null;
  // Use the longest freeze time across all selected modes
  let maxMin = 0;
  let tip = '';
  modeArr.forEach(m => {
    const ft = FREEZE_TIMES[m];
    if (ft && ft.min > maxMin) { maxMin = ft.min; tip = ft.tip; }
  });
  return maxMin > 0 ? { min: maxMin, tip } : null;
}
