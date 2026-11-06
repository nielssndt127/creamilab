const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export async function generateFlavorImage(flavorText) {
  const prompt = `Professional food photography of ${flavorText} ice cream dessert. Soft serve swirl in a clear Ninja Creami pint container, beautiful studio lighting, vibrant colors matching the flavor profile, clean minimalist background, appetizing and commercial quality. No text, no logos, no watermarks.`;

  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-image-1',
      prompt,
      n: 1,
      size: '1024x1024',
      output_format: 'jpeg',
      quality: 'low',
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Image gen error ${res.status}`);
  }

  const data = await res.json();
  return `data:image/jpeg;base64,${data.data[0].b64_json}`;
}
