/**
 * Composites raw captures into App Store-ready 1290×2796 marketing screenshots.
 * Each gets a branded background, headline, and the app screenshot centred inside
 * a subtle rounded-rect phone silhouette.
 */
import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAW  = path.join(__dirname, '../screenshots/raw');
const OUT  = path.join(__dirname, '../screenshots/ios');

// App Store 6.7" dimensions
const SW = 1290, SH = 2796;

// Palette
const CREAM  = '#FAF8F5';
const CORAL  = '#FF6B6B';
const CHAR   = '#2C2523';

// ── Helpers ────────────────────────────────────────────────────────────────
async function makeBackground(headline, subline, bgTop, bgBot) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%"   stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBot}"/>
      </linearGradient>
    </defs>
    <rect width="${SW}" height="${SH}" fill="url(#bg)"/>

    <!-- Decorative circle blob -->
    <circle cx="${SW/2}" cy="480" r="520" fill="${CORAL}" opacity="0.07"/>

    <!-- Headline -->
    <text x="${SW/2}" y="330"
          font-family="Georgia, 'Times New Roman', serif"
          font-size="108" font-weight="bold"
          fill="${CHAR}" text-anchor="middle"
          letter-spacing="-2">${headline}</text>

    <!-- Sub-line -->
    <text x="${SW/2}" y="430"
          font-family="Helvetica Neue, Arial, sans-serif"
          font-size="58" font-weight="normal"
          fill="${CHAR}" opacity="0.45" text-anchor="middle">${subline}</text>

    <!-- Bottom brand lockup -->
    <text x="${SW/2}" y="${SH - 110}"
          font-family="Georgia, serif"
          font-size="72" font-weight="bold"
          fill="${CORAL}" text-anchor="middle"
          opacity="0.8">creamilab</text>
    <rect x="${SW/2 - 160}" y="${SH - 88}" width="320" height="10" rx="5"
          fill="${CORAL}" opacity="0.35"/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function phoneFrame(screenshotPath) {
  // Raw screenshot: 1170×2532  →  scale to fit inside phone area
  const PW = 1010, PH = 2060;   // phone content area
  const PX = (SW - PW) / 2;     // x offset to centre
  const PY = 520;                // y offset from top

  const CORNER = 88;

  // Rounded-rect mask for the screenshot
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}">
    <rect width="${PW}" height="${PH}" rx="${CORNER}" ry="${CORNER}" fill="white"/>
  </svg>`);

  // Resize raw screenshot to phone content dimensions
  const resized = await sharp(screenshotPath)
    .resize(PW, PH, { fit: 'cover', position: 'top' })
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  // Phone outline SVG (drawn on top)
  const outline = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}">
    <rect x="2" y="2" width="${PW-4}" height="${PH-4}"
          rx="${CORNER}" ry="${CORNER}"
          fill="none" stroke="rgba(44,37,35,0.12)" stroke-width="4"/>
    <!-- Side button -->
    <rect x="${PW-6}" y="300" width="6" height="120" rx="3" fill="rgba(44,37,35,0.08)"/>
    <!-- Volume buttons -->
    <rect x="0" y="280" width="6" height="90" rx="3" fill="rgba(44,37,35,0.08)"/>
    <rect x="0" y="390" width="6" height="90" rx="3" fill="rgba(44,37,35,0.08)"/>
    <!-- Dynamic Island pill -->
    <rect x="${PW/2 - 70}" y="22" width="140" height="36" rx="18"
          fill="rgba(44,37,35,0.82)"/>
  </svg>`);

  return { resized, outline, PW, PH, PX, PY };
}

async function buildScreen(rawFile, headline, subline, bgTop, bgBot, outName) {
  console.log(`  Building ${outName}...`);

  const bg = await makeBackground(headline, subline, bgTop, bgBot);
  const { resized, outline, PW, PH, PX, PY } = await phoneFrame(`${RAW}/${rawFile}`);

  // Shadow layer under the phone
  const shadow = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}">
    <defs>
      <filter id="shadow">
        <feGaussianBlur stdDeviation="40"/>
      </filter>
    </defs>
    <rect x="${PX + 30}" y="${PY + 40}" width="${PW}" height="${PH}"
          rx="88" fill="rgba(44,37,35,0.18)" filter="url(#shadow)"/>
  </svg>`);

  await sharp(bg)
    .composite([
      { input: shadow,  top: 0,   left: 0   },
      { input: resized, top: PY,  left: PX  },
      { input: outline, top: PY,  left: PX  },
    ])
    .png()
    .toFile(`${OUT}/${outName}.png`);

  console.log(`  ✓ ${outName}.png`);
}

// ── Generate all 5 screenshots ─────────────────────────────────────────────
console.log('Generating App Store marketing screenshots…\n');

await buildScreen(
  'screen-1-welcome.png',
  'Your flavor. Your way.',
  'Enter any idea — AI builds the recipe',
  '#FAF8F5', '#F5EDE6',
  '01-welcome'
);

await buildScreen(
  'screen-1b-flavor.png',
  'Just type the flavor.',
  'Natural language → instant ingredients',
  '#FFF5F5', '#FAF0EE',
  '02-flavor-input'
);

await buildScreen(
  'screen-2-modes.png',
  'Pick your Creami mode.',
  'Sorbet · Ice Cream · Gelato · Frozen Yogurt',
  '#FAF8F5', '#F0F5FA',
  '03-mode-select'
);

await buildScreen(
  'screen-3-builder.png',
  'Every ingredient. Tracked.',
  'Adjust volumes with a tap. Save to history.',
  '#FAF8F5', '#F5F0FA',
  '04-recipe-builder'
);

await buildScreen(
  'screen-4-pint.png',
  'Never overflow a pint.',
  'Live fill monitor · Standard &amp; Deluxe',
  '#FAF8F5', '#F5FAF0',
  '05-pint-monitor'
);

console.log('\n✅  All 5 App Store screenshots ready in screenshots/ios/');
