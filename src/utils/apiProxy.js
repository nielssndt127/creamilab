// Shared client for the creamilab-ai-proxy Cloudflare Worker (worker/), which
// holds the real OpenAI key server-side so it never ships inside the app bundle.
const PROXY_URL = import.meta.env.VITE_API_PROXY_URL;
const APP_SECRET = import.meta.env.VITE_APP_SHARED_SECRET;

export async function callProxy(path, body) {
  const res = await fetch(`${PROXY_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-App-Secret': APP_SECRET,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}
