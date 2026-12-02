const KEY = 'cl_freezer';

export function getFreezerPints() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch { return []; }
}

export function addToFreezer({ flavor, modes, readyHours }) {
  const pints = getFreezerPints();
  const pint  = { id: Date.now().toString(), flavor, modes, frozenAt: Date.now(), readyHours };
  localStorage.setItem(KEY, JSON.stringify([pint, ...pints]));
  return pint;
}

export function removeFromFreezer(id) {
  const pints = getFreezerPints().filter(p => p.id !== id);
  localStorage.setItem(KEY, JSON.stringify(pints));
  return pints;
}

export function getReadyStatus(pint) {
  const elapsedH  = (Date.now() - pint.frozenAt) / 3_600_000;
  const remaining = Math.max(0, pint.readyHours - elapsedH);
  return {
    isReady:   remaining <= 0,
    hoursLeft: remaining,
    progress:  Math.min(1, elapsedH / pint.readyHours),
  };
}

export function formatTimeLeft(hoursLeft) {
  if (hoursLeft <= 0) return 'Ready!';
  let h = Math.floor(hoursLeft);
  let m = Math.round((hoursLeft - h) * 60);
  if (m === 60) { h += 1; m = 0; }
  if (h === 0) return `${m}m left`;
  if (m === 0) return `${h}h left`;
  return `${h}h ${m}m left`;
}
