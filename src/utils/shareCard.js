export async function buildShareCard({ flavorText, modeLabels, calories, imageDataUrl }) {
  const SIZE = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');

  // Draw AI image as cover
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageDataUrl;
  });
  const scale = Math.max(SIZE / img.width, SIZE / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);

  // Bottom scrim
  const scrim = ctx.createLinearGradient(0, SIZE * 0.38, 0, SIZE);
  scrim.addColorStop(0, 'rgba(0,0,0,0)');
  scrim.addColorStop(0.6, 'rgba(0,0,0,0.55)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.88)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Top-right: "ninja creami ✦"
  ctx.font = '500 30px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.50)';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText('ninja creami ✦', SIZE - 48, 52);

  // Mode pill + calories — second line from bottom
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.font = '500 40px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.60)';
  const sub = [modeLabels.join(' · '), calories ? `${calories} cal` : '']
    .filter(Boolean)
    .join('  ·  ');
  ctx.fillText(sub, 52, SIZE - 130);

  // Flavor name — large, word-wrapped
  ctx.font = 'bold 86px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const maxWidth = SIZE - 104;
  const words = flavorText.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineH = 96;
  const nameBottom = SIZE - 190;
  [...lines].reverse().forEach((l, i) => {
    ctx.fillText(l, 52, nameBottom - i * lineH);
  });

  // Bottom bar: creamilab wordmark left, download CTA right
  ctx.textBaseline = 'bottom';

  // "creami" in brand red
  ctx.font = 'bold 38px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#FF6B6B';
  ctx.textAlign = 'left';
  ctx.fillText('creami', 52, SIZE - 48);
  const crW = ctx.measureText('creami').width;

  // "lab" in white
  ctx.fillStyle = 'rgba(255,255,255,0.90)';
  ctx.fillText('lab', 52 + crW, SIZE - 48);

  // Right: download nudge
  ctx.font = '500 28px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.textAlign = 'right';
  ctx.fillText('creamilab.app', SIZE - 52, SIZE - 48);

  const slug = flavorText.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(new File([blob], `creamilab-${slug}.png`, { type: 'image/png' })),
      'image/png',
    );
  });
}
