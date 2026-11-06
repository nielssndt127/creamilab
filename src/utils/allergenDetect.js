const DAIRY    = ['milk', 'cream', 'cheese', 'yogurt', 'butter', 'whey', 'lactose', 'ghee'];
const GLUTEN   = ['cookie', 'brownie', 'oreo', 'graham', 'wheat', 'biscuit', 'flour', 'granola'];
const NUTS     = ['peanut', 'almond', 'cashew', 'hazelnut', 'walnut', 'pistachio', 'pecan', 'praline', 'nut butter', 'tahini'];
const ANIMAL   = [...DAIRY, 'egg', 'honey', 'collagen', 'gelatin'];
const HIGH_P   = ['protein', 'whey', 'collagen'];

function hasAny(ingredients, keywords) {
  return ingredients.some(ing =>
    keywords.some(kw => ing.name.toLowerCase().includes(kw))
  );
}

export function detectTags(ingredients, nutritionTotal) {
  if (!ingredients?.length) return [];
  const tags = [];

  const isVegan     = !hasAny(ingredients, ANIMAL);
  const isDairyFree = !hasAny(ingredients, DAIRY);
  const isGlutenFree= !hasAny(ingredients, GLUTEN);
  const isNutFree   = !hasAny(ingredients, NUTS);
  const hiProtein   = hasAny(ingredients, HIGH_P) || (nutritionTotal?.protein >= 20);
  const lowCal      = nutritionTotal?.cal > 0 && nutritionTotal?.cal <= 320;

  if (isVegan)               tags.push({ label: '🌱 Vegan',        color: '#34D399', bg: '#ECFDF5' });
  else if (isDairyFree)      tags.push({ label: '🥛 Dairy-Free',   color: '#60A5FA', bg: '#EFF6FF' });
  if (isGlutenFree)          tags.push({ label: '🌾 Gluten-Free',  color: '#F59E0B', bg: '#FFFBEB' });
  if (isNutFree)             tags.push({ label: '🥜 Nut-Free',     color: '#A78BFA', bg: '#F5F3FF' });
  if (hiProtein)             tags.push({ label: '💪 High Protein', color: '#5F8BFF', bg: '#F2F6FF' });
  if (lowCal)                tags.push({ label: '🥗 Low Cal',      color: '#8FD8B5', bg: '#EFFAF5' });

  return tags;
}
