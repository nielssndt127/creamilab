const ICON_MAP = [
  ['whole milk',     '🥛'], ['oat milk',    '🥛'], ['almond milk', '🥛'],
  ['soy milk',       '🥛'], ['skim milk',   '🥛'], ['milk',        '🥛'],
  ['heavy cream',    '🫙'], ['coconut cream','🫙'], ['cream cheese','🫙'],
  ['greek yogurt',   '🫙'], ['yogurt',      '🫙'],
  ['peanut butter',  '🥜'], ['almond butter','🥜'], ['cashew butter','🥜'],
  ['hazelnut',       '🌰'], ['pistachio',   '🫘'],
  ['tahini',         '🥜'],
  ['cocoa',          '🍫'], ['chocolate',   '🍫'], ['nutella',     '🍫'],
  ['brownie',        '🍫'], ['oreo',        '🍪'], ['cookie',      '🍪'],
  ['matcha',         '🍵'], ['green tea',   '🍵'],
  ['espresso',       '☕'], ['cold brew',   '☕'], ['coffee',      '☕'], ['mocha', '☕'],
  ['vanilla',        '🌿'], ['caramel',     '🍯'], ['honey',       '🍯'],
  ['maple',          '🍁'],
  ['sugar',          '🍬'], ['sweetener',   '🍬'], ['erythritol',  '🍬'],
  ['monk fruit',     '🍬'], ['stevia',      '🍬'], ['agave',       '🍬'],
  ['protein',        '💪'], ['collagen',    '💪'], ['whey',        '💪'],
  ['mango',          '🥭'],
  ['strawberry',     '🍓'], ['raspberry',   '🍓'], ['berry',       '🍓'],
  ['blueberry',      '🫐'],
  ['cherry',         '🍒'],
  ['banana',         '🍌'],
  ['peach',          '🍑'],
  ['lemon',          '🍋'], ['lime',        '🍋'], ['citrus',      '🍋'],
  ['orange',         '🍊'],
  ['pineapple',      '🍍'],
  ['passion fruit',  '🌺'], ['guava',       '🌺'], ['papaya',      '🌺'],
  ['coconut',        '🥥'],
  ['water',          '💧'], ['juice',       '🧃'],
  ['mint',           '🌿'],
  ['granola',        '🌾'], ['sprinkles',   '🎉'],
  ['chocolate chip', '🍫'],
];

const CATEGORY_ICON = {
  liquid: '💧',
  fat:    '🫙',
  sugar:  '🍬',
  other:  '✨',
};

export function getIngredientIcon(name, category) {
  const lower = name.toLowerCase();
  for (const [kw, icon] of ICON_MAP) {
    if (lower.includes(kw)) return icon;
  }
  return CATEGORY_ICON[category] || '✨';
}
