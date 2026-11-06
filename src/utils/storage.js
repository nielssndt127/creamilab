const KEY = 'creamilab_history';

export function getHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRecipe(recipe) {
  const history = getHistory();
  const updated = [
    { ...recipe, id: Date.now(), savedAt: new Date().toISOString() },
    ...history,
  ].slice(0, 20);
  try {
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch {
    // storage quota exceeded — drop oldest
  }
  return updated;
}

export function saveSpinRating(id, { stars, texture, note }) {
  const history = getHistory();
  const updated = history.map(r => r.id === id ? { ...r, spinRating: { stars, texture, note, loggedAt: new Date().toISOString() } } : r);
  try { localStorage.setItem(KEY, JSON.stringify(updated)); } catch {}
  return updated;
}

export function clearHistory() {
  localStorage.removeItem(KEY);
  return [];
}
