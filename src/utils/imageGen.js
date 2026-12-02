import { callProxy } from './apiProxy';

export async function generateFlavorImage(flavorText) {
  const { imageDataUrl } = await callProxy('/image', { flavorText });
  return imageDataUrl;
}
