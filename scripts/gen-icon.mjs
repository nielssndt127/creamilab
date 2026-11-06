// Generates assets/icon-only.png (1024x1024) — the source for @capacitor/assets
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath   = path.join(__dirname, '../assets/icon-only.png');

// SVG icon: cream background, large "CL" logotype in coral
// Whisk illustration below the text
const SIZE = 1024;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FDF9F5"/>
      <stop offset="100%" stop-color="#FAF0EA"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1024" height="1024" rx="230" fill="url(#bg)"/>

  <!-- Soft inner glow circle -->
  <circle cx="512" cy="460" r="340" fill="#FF6B6B" opacity="0.07"/>

  <!-- Whisk icon, centred -->
  <!-- Handle -->
  <line x1="512" y1="170" x2="512" y2="310" stroke="#FF6B6B" stroke-width="28" stroke-linecap="round"/>
  <line x1="452" y1="205" x2="572" y2="205" stroke="#FF6B6B" stroke-width="22" stroke-linecap="round"/>
  <line x1="435" y1="258" x2="589" y2="258" stroke="#FF6B6B" stroke-width="18" stroke-linecap="round"/>

  <!-- Outer balloon -->
  <path d="M512 310 C 310 350, 290 520, 350 630 C 395 710, 629 710, 674 630 C 734 520, 714 350, 512 310Z"
        fill="none" stroke="#FF6B6B" stroke-width="26" stroke-linejoin="round"/>

  <!-- Inner wires -->
  <path d="M512 310 C 390 390, 385 530, 432 620"
        fill="none" stroke="#FF6B6B" stroke-width="18" stroke-linecap="round"/>
  <path d="M512 310 C 634 390, 639 530, 592 620"
        fill="none" stroke="#FF6B6B" stroke-width="18" stroke-linecap="round"/>
  <path d="M512 310 L 512 618"
        fill="none" stroke="#FF6B6B" stroke-width="16" stroke-linecap="round"
        stroke-dasharray="30 34" opacity="0.6"/>

  <!-- "creamilab" wordmark -->
  <text x="512" y="830"
        font-family="Georgia, serif"
        font-size="110"
        font-weight="bold"
        fill="#2C2523"
        text-anchor="middle"
        letter-spacing="-3">creamilab</text>

  <!-- Coral underline accent -->
  <rect x="312" y="852" width="400" height="12" rx="6" fill="#FF6B6B" opacity="0.7"/>
</svg>`;

await sharp(Buffer.from(svg))
  .resize(SIZE, SIZE)
  .png()
  .toFile(outPath);

console.log(`✓ Icon written to ${outPath}`);
