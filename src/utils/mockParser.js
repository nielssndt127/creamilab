let _id = 1;
const uid = () => `ing_${Date.now()}_${_id++}`;

// ── Base flavor profiles ──────────────────────────────────────────────────────
const FLAVOR_BASES = {
  mango:      [{ name: 'Alphonso Mango Puree',   volume: 160, unit: 'ml', category: 'liquid' },
               { name: 'Coconut Milk',            volume:  80, unit: 'ml', category: 'liquid' }],
  strawberry: [{ name: 'Fresh Strawberry Puree',  volume: 180, unit: 'ml', category: 'liquid' },
               { name: 'Heavy Cream',             volume:  60, unit: 'ml', category: 'fat'    }],
  raspberry:  [{ name: 'Raspberry Puree',         volume: 180, unit: 'ml', category: 'liquid' },
               { name: 'Cream Cheese',            volume:  55, unit: 'ml', category: 'fat'    }],
  chocolate:  [{ name: 'Whole Milk',              volume: 200, unit: 'ml', category: 'liquid' },
               { name: 'Heavy Cream',             volume:  60, unit: 'ml', category: 'fat'    },
               { name: 'Dutch Cocoa Powder',      volume:  20, unit: 'g',  category: 'other'  }],
  vanilla:    [{ name: 'Whole Milk',              volume: 220, unit: 'ml', category: 'liquid' },
               { name: 'Heavy Cream',             volume:  80, unit: 'ml', category: 'fat'    },
               { name: 'Vanilla Bean Paste',      volume:   8, unit: 'ml', category: 'other'  }],
  banana:     [{ name: 'Ripe Banana (mashed)',    volume: 120, unit: 'ml', category: 'liquid' },
               { name: 'Whole Milk',              volume: 120, unit: 'ml', category: 'liquid' }],
  matcha:     [{ name: 'Coconut Milk',            volume: 200, unit: 'ml', category: 'liquid' },
               { name: 'Heavy Cream',             volume:  60, unit: 'ml', category: 'fat'    },
               { name: 'Ceremonial Matcha',       volume:  12, unit: 'g',  category: 'other'  }],
  lemon:      [{ name: 'Fresh Lemon Juice',       volume:  90, unit: 'ml', category: 'liquid' },
               { name: 'Water',                   volume: 120, unit: 'ml', category: 'liquid' }],
  peach:      [{ name: 'Peach Puree',             volume: 160, unit: 'ml', category: 'liquid' },
               { name: 'Greek Yogurt',            volume:  80, unit: 'ml', category: 'fat'    }],
  blueberry:  [{ name: 'Blueberry Puree',         volume: 180, unit: 'ml', category: 'liquid' },
               { name: 'Whole Milk',              volume:  80, unit: 'ml', category: 'liquid' }],
  coffee:     [{ name: 'Cold Brew Concentrate',   volume: 120, unit: 'ml', category: 'liquid' },
               { name: 'Oat Milk',                volume: 100, unit: 'ml', category: 'liquid' },
               { name: 'Heavy Cream',             volume:  50, unit: 'ml', category: 'fat'    }],
  pistachio:  [{ name: 'Pistachio Paste',         volume:  60, unit: 'ml', category: 'fat'    },
               { name: 'Whole Milk',              volume: 180, unit: 'ml', category: 'liquid' }],
};

// ── Keyword add-ins (multi-word first) ──────────────────────────────────────
const KEYWORD_ADDINS = [
  { kw: 'peanut butter', ing: { name: 'Natural Peanut Butter', volume: 45, unit: 'ml', category: 'fat'   } },
  { kw: 'cream cheese',  ing: { name: 'Cream Cheese',          volume: 55, unit: 'ml', category: 'fat'   } },
  { kw: 'maple syrup',   ing: { name: 'Maple Syrup',           volume: 30, unit: 'ml', category: 'sugar' } },
  { kw: 'protein',       ing: { name: 'Vanilla Protein Powder',volume: 30, unit: 'g',  category: 'other' } },
  { kw: 'honey',         ing: { name: 'Raw Honey',             volume: 30, unit: 'ml', category: 'sugar' } },
  { kw: 'maple',         ing: { name: 'Maple Syrup',           volume: 30, unit: 'ml', category: 'sugar' } },
  { kw: 'agave',         ing: { name: 'Agave Nectar',          volume: 25, unit: 'ml', category: 'sugar' } },
  { kw: 'chunk',         ing: { name: 'Mix-in Chunks',         volume: 40, unit: 'g',  category: 'other' } },
  { kw: 'cookie',        ing: { name: 'Cookie Crumbles',       volume: 35, unit: 'g',  category: 'other' } },
  { kw: 'almond',        ing: { name: 'Almond Butter',         volume: 40, unit: 'ml', category: 'fat'   } },
  { kw: 'coconut',       ing: { name: 'Coconut Cream',         volume: 80, unit: 'ml', category: 'fat'   } },
  { kw: 'yogurt',        ing: { name: 'Greek Yogurt',          volume: 90, unit: 'ml', category: 'fat'   } },
  { kw: 'sugar',         ing: { name: 'Cane Sugar',            volume: 40, unit: 'g',  category: 'sugar' } },
  { kw: 'caramel',       ing: { name: 'Caramel Sauce',         volume: 30, unit: 'ml', category: 'sugar' } },
  { kw: 'sprinkle',      ing: { name: 'Rainbow Sprinkles',     volume: 15, unit: 'g',  category: 'other' } },
];

const DEFAULT = [
  { name: 'Whole Milk',     volume: 240, unit: 'ml', category: 'liquid' },
  { name: 'Heavy Cream',    volume:  60, unit: 'ml', category: 'fat'    },
  { name: 'Cane Sugar',     volume:  50, unit: 'g',  category: 'sugar'  },
  { name: 'Vanilla Extract',volume:   5, unit: 'ml', category: 'other'  },
];

export function parseFlavorInput(input) {
  if (!input?.trim()) return DEFAULT.map(i => ({ ...i, id: uid() }));

  const lower = input.toLowerCase();
  const results = [];

  // 1. Find the first matching flavor base
  for (const [flavor, base] of Object.entries(FLAVOR_BASES)) {
    if (lower.includes(flavor)) {
      base.forEach(i => results.push({ ...i, id: uid() }));
      break;
    }
  }

  // Fallback liquid base if nothing matched
  if (results.length === 0) {
    results.push({ name: 'Whole Milk',  volume: 200, unit: 'ml', category: 'liquid', id: uid() });
    results.push({ name: 'Heavy Cream', volume:  60, unit: 'ml', category: 'fat',    id: uid() });
  }

  // 2. Add keyword-driven extras (multi-word before single-word)
  const addedNames = new Set(results.map(r => r.name));
  KEYWORD_ADDINS.forEach(({ kw, ing }) => {
    if (lower.includes(kw) && !addedNames.has(ing.name)) {
      results.push({ ...ing, id: uid() });
      addedNames.add(ing.name);
    }
  });

  // 3. Ensure a sweetener exists
  const hasSugar = results.some(i => i.category === 'sugar');
  if (!hasSugar) {
    results.push({ name: 'Cane Sugar', volume: 40, unit: 'g', category: 'sugar', id: uid() });
  }

  return results;
}

export function getDefaultIngredients() {
  return DEFAULT.map(i => ({ ...i, id: uid() }));
}
