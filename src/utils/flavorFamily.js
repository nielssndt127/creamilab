const FAMILIES = [
  {
    key: 'berry',
    accent: '#FF6B8A',
    cardBg: '#FFF1F5',
    keywords: ['strawberry', 'raspberry', 'berry', 'cherry', 'blueberry', 'cranberry', 'blackberry'],
  },
  {
    key: 'chocolate',
    accent: '#7A4A36',
    cardBg: '#F7F0EC',
    keywords: ['chocolate', 'brownie', 'cookie dough', 'mocha', 'cocoa', 'oreo', 'nutella', 'espresso brownie', 'dark choc'],
  },
  {
    key: 'mint',
    accent: '#8FD8B5',
    cardBg: '#EFFAF5',
    keywords: ['mint', 'matcha', 'green tea', 'basil', 'fresh herb'],
  },
  {
    key: 'nut',
    accent: '#A8C85F',
    cardBg: '#F5F9EC',
    keywords: ['pistachio', 'almond', 'peanut', 'hazelnut', 'cashew', 'walnut', 'pecan', 'praline'],
  },
  {
    key: 'tropical',
    accent: '#FFB84D',
    cardBg: '#FFF7E8',
    keywords: ['mango', 'pineapple', 'passion fruit', 'tropical', 'peach', 'lemon', 'orange', 'citrus', 'banana', 'coconut', 'lime', 'guava', 'papaya'],
  },
  {
    key: 'vanilla',
    accent: '#C4A882',
    cardBg: '#FCF8F1',
    keywords: ['vanilla', 'cheesecake', 'custard', 'caramel', 'butterscotch', 'toffee', 'cream cheese'],
  },
  {
    key: 'protein',
    accent: '#5F8BFF',
    cardBg: '#F2F6FF',
    keywords: ['protein', 'fitness', 'macro', 'whey', 'collagen', 'pb banana', 'peanut butter banana'],
  },
];

const DEFAULT = { key: 'default', accent: '#FF6B6B', cardBg: '#FAF8F5' };

export function detectFamily(flavorText) {
  if (!flavorText) return DEFAULT;
  const lower = flavorText.toLowerCase();
  for (const fam of FAMILIES) {
    if (fam.keywords.some(kw => lower.includes(kw))) return fam;
  }
  return DEFAULT;
}

// Hex color with alpha, e.g. withAlpha('#FF6B8A', 0.08) → 'rgba(255,107,138,0.08)'
export function withAlpha(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
