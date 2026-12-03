// Thin proxy in front of the OpenAI API so the real API key never ships
// inside the CreamiLab app bundle. The app sends only recipe/image
// parameters here; this Worker builds the prompt and holds the key.

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-App-Secret',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
  });
}

function buildRecipePrompt(flavorInput, modes, { fridgeItems = '', avoidItems = '', dietaryPrefs = '' } = {}) {
  const modeList = [...modes].join(', ');

  const fridgeLine = fridgeItems.trim()
    ? `\nPriority: try to use these ingredients the user already has: ${fridgeItems.trim()}.` : '';
  const avoidLine  = avoidItems.trim()
    ? `\nStrictly avoid these ingredients (allergies/preferences): ${avoidItems.trim()}.` : '';
  const dietLine   = dietaryPrefs.trim()
    ? `\nDietary preference: ${dietaryPrefs.trim()}.` : '';

  return `You are an expert Ninja Creami recipe developer. Generate a precise, creative recipe for a Ninja Creami based on this request.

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
}

async function handleRecipe(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.flavorInput || !Array.isArray(body?.modes)) {
    return json({ error: 'flavorInput and modes are required' }, 400);
  }

  const prompt = buildRecipePrompt(body.flavorInput, body.modes, {
    fridgeItems: body.fridgeItems, avoidItems: body.avoidItems, dietaryPrefs: body.dietaryPrefs,
  });

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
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
    return json({ error: err?.error?.message || `OpenAI error ${res.status}` }, 502);
  }

  const data = await res.json();
  const raw = data.choices[0].message.content.trim();
  const cleaned = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return json({ error: 'Model returned malformed JSON' }, 502);
  }

  let _id = 1;
  const uid = () => `ai_${Date.now()}_${_id++}`;

  return json({
    ingredients: (parsed.ingredients || []).map(i => ({ ...i, id: uid() })),
    tip: parsed.tip || null,
  });
}

async function handleImage(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.flavorText) {
    return json({ error: 'flavorText is required' }, 400);
  }

  const prompt = `Professional food photography of ${body.flavorText} ice cream dessert. Soft serve swirl in a clear Ninja Creami pint container, beautiful studio lighting, vibrant colors matching the flavor profile, clean minimalist background, appetizing and commercial quality. No text, no logos, no watermarks.`;

  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-image-2',
      prompt,
      n: 1,
      size: '1024x1024',
      output_format: 'jpeg',
      quality: 'low',
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return json({ error: err?.error?.message || `Image gen error ${res.status}` }, 502);
  }

  const data = await res.json();
  return json({ imageDataUrl: `data:image/jpeg;base64,${data.data[0].b64_json}` });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    if (request.headers.get('X-App-Secret') !== env.APP_SHARED_SECRET) {
      return json({ error: 'Unauthorized' }, 401);
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.RATE_LIMITER.limit({ key: ip });
    if (!success) {
      return json({ error: 'Too many requests, please slow down.' }, 429);
    }

    const { pathname } = new URL(request.url);
    try {
      if (request.method === 'POST' && pathname === '/recipe') return await handleRecipe(request, env);
      if (request.method === 'POST' && pathname === '/image')  return await handleImage(request, env);
    } catch (err) {
      return json({ error: err.message || 'Internal error' }, 500);
    }

    return json({ error: 'Not found' }, 404);
  },
};
