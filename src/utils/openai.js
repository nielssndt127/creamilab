const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export async function generateRecipe(flavorInput, modes, { fridgeItems = '', avoidItems = '', dietaryPrefs = '' } = {}) {
  const modeList = [...modes].join(', ');

  const fridgeLine = fridgeItems.trim()
    ? `\nPriority: try to use these ingredients the user already has: ${fridgeItems.trim()}.` : '';
  const avoidLine  = avoidItems.trim()
    ? `\nStrictly avoid these ingredients (allergies/preferences): ${avoidItems.trim()}.` : '';
  const dietLine   = dietaryPrefs.trim()
    ? `\nDietary preference: ${dietaryPrefs.trim()}.` : '';

  const prompt = `You are an expert Ninja Creami recipe developer. Generate a precise, creative recipe for a Ninja Creami based on this request.

Flavor request: "${flavorInput}"
Ninja Creami programs to optimise for: ${modeList}${fridgeLine}${avoidLine}${dietLine}

Return ONLY a JSON object with this exact structure (no markdown, no explanation):
{
  "ingredients": [
    { "name": "ingredient name", "volume": 120, "unit": "ml", "category": "liquid" },
    { "name": "ingredient name", "volume": 40, "unit": "g", "category": "sugar" }
  ],
  "tip": "One short sentence tip for best results"
}

Rules:
- category must be one of: liquid, fat, sugar, other
- units must be ml or g
- Total liquid volume should be 300–450ml for standard pint (473ml), leaving room for expansion
- Include 3–6 ingredients, always include a sweetener (sugar category)
- Be creative and specific — use real ingredient names like "Alphonso Mango Puree" not just "mango"
- For high-protein requests, include protein powder
- For vegan requests, use plant-based milks and avoid dairy`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 500,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `OpenAI error ${res.status}`);
  }

  const data = await res.json();
  const raw = data.choices[0].message.content.trim();

  // Strip markdown code fences if present
  const json = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  const parsed = JSON.parse(json);

  let _id = 1;
  const uid = () => `ai_${Date.now()}_${_id++}`;

  return {
    ingredients: parsed.ingredients.map(i => ({ ...i, id: uid() })),
    tip: parsed.tip || null,
  };
}
