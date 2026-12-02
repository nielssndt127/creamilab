import { callProxy } from './apiProxy';

export async function generateRecipe(flavorInput, modes, { fridgeItems = '', avoidItems = '', dietaryPrefs = '' } = {}) {
  return callProxy('/recipe', {
    flavorInput,
    modes: [...modes],
    fridgeItems,
    avoidItems,
    dietaryPrefs,
  });
}
