import { InAppReview } from '@capacitor-community/in-app-review';

const SAVE_COUNT_KEY  = 'cl_save_count';
const LAST_PROMPT_KEY = 'cl_last_review_prompt';

// Prompt on 2nd and 10th save, then every 20 saves after that.
// Apple rate-limits actual display to 3x per 365 days — we just request it.
const PROMPT_AT = [2, 10];
const REPEAT_EVERY = 20;

function shouldPrompt(count) {
  if (PROMPT_AT.includes(count)) return true;
  if (count > 10 && (count - 10) % REPEAT_EVERY === 0) return true;
  return false;
}

export async function onRecipeSaved() {
  try {
    const count = (parseInt(localStorage.getItem(SAVE_COUNT_KEY) || '0', 10)) + 1;
    localStorage.setItem(SAVE_COUNT_KEY, String(count));

    if (!shouldPrompt(count)) return;

    // Don't prompt more than once per 30 days regardless
    const lastPrompt = parseInt(localStorage.getItem(LAST_PROMPT_KEY) || '0', 10);
    const daysSince  = (Date.now() - lastPrompt) / (1000 * 60 * 60 * 24);
    if (lastPrompt && daysSince < 30) return;

    localStorage.setItem(LAST_PROMPT_KEY, String(Date.now()));
    await InAppReview.requestReview();
  } catch {
    // Silently fail — never block the save flow
  }
}
