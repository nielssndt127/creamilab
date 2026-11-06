const CAT_CONFIG = {
  liquid: { color: '#FFB5C8', label: 'Liquid Base',    dot: '#FF8FAB' },
  fat:    { color: '#F5E6D3', label: 'Fat Content',    dot: '#DDB891' },
  sugar:  { color: '#FFF0C2', label: 'Sweetener',      dot: '#F0C840' },
  other:  { color: '#DDD8D0', label: 'Mix-ins & More', dot: '#B0A89E' },
};

const CAT_ORDER = ['liquid', 'fat', 'sugar', 'other'];

// SVG geometry constants
const W = 160, H = 190;
const CUP_TOP_Y   = 26;  // top of fill area
const CUP_BOT_Y   = 162; // bottom of fill area
const CUP_TOP_HW  = 62;  // half-width at top
const CUP_BOT_HW  = 44;  // half-width at bottom
const CX          = W / 2;
const FILL_H      = CUP_BOT_Y - CUP_TOP_Y; // 136px total fill area

const cupOutlinePath = `M ${CX - CUP_TOP_HW} ${CUP_TOP_Y} L ${CX + CUP_TOP_HW} ${CUP_TOP_Y} L ${CX + CUP_BOT_HW} ${CUP_BOT_Y} L ${CX - CUP_BOT_HW} ${CUP_BOT_Y} Z`;

export default function PintFillMonitor({ ingredients, pintSize, onPintSizeChange, isWarning }) {
  const maxVol = pintSize === 'deluxe' ? 710 : 473;

  // Group volumes
  const grouped = { liquid: 0, fat: 0, sugar: 0, other: 0 };
  ingredients.forEach(ing => {
    const cat = CAT_ORDER.includes(ing.category) ? ing.category : 'other';
    grouped[cat] += Number(ing.volume) || 0;
  });

  const totalVol = Object.values(grouped).reduce((a, b) => a + b, 0);
  const rawFill  = totalVol / maxVol;
  const clampedFill = Math.min(rawFill, 1.04); // allow slight visual overflow

  // Build fill layers bottom-to-top
  const layers = [];
  let curY = CUP_BOT_Y;
  CAT_ORDER.forEach(cat => {
    const vol = grouped[cat];
    if (vol <= 0) return;
    const h   = Math.min((vol / maxVol) * FILL_H, curY - CUP_TOP_Y);
    const top = curY - h;
    layers.push({ cat, y: top, height: h });
    curY = top;
  });

  // 473ml reference line in deluxe mode
  const std473LineY = pintSize === 'deluxe'
    ? CUP_BOT_Y - (473 / 710) * FILL_H
    : null;

  const accent = isWarning ? '#F59E0B' : '#FF6B6B';

  return (
    <div className="flex flex-col items-center gap-4 w-full">

      {/* Pint size toggle */}
      <div className="flex items-center gap-1 bg-[#F0EDE8] rounded-full p-1 self-center">
        {['standard', 'deluxe'].map(size => (
          <button
            key={size}
            onClick={() => onPintSizeChange(size)}
            className={`px-4 py-1.5 rounded-full text-[11px] font-black transition-all duration-200 ${
              pintSize === size
                ? 'bg-white text-[#2C2523] shadow-sm'
                : 'text-[#2C2523]/38'
            }`}
          >
            {size === 'standard' ? 'Standard 473ml' : 'Deluxe 710ml'}
          </button>
        ))}
      </div>

      {/* SVG cup */}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="cup-clip">
            <path d={cupOutlinePath} />
          </clipPath>
        </defs>

        {/* Cup background */}
        <path d={cupOutlinePath} fill="#F7F4EF" />

        {/* Ingredient fill layers */}
        {layers.map((layer) => (
          <rect
            key={layer.cat}
            x={0}
            y={layer.y}
            width={W}
            height={layer.height}
            fill={CAT_CONFIG[layer.cat].color}
            clipPath="url(#cup-clip)"
          />
        ))}

        {/* Ripple / texture lines on each layer */}
        {layers.map((layer) => {
          const midY = layer.y + layer.height / 2;
          return layer.height > 14 ? (
            <line
              key={`ripple-${layer.cat}`}
              x1={CX - CUP_TOP_HW + 12} y1={midY}
              x2={CX + CUP_TOP_HW - 12} y2={midY}
              stroke="white" strokeWidth="1.2" strokeDasharray="5 6" opacity="0.55"
              clipPath="url(#cup-clip)"
            />
          ) : null;
        })}

        {/* 473ml reference dashed line (deluxe mode only) */}
        {std473LineY && (
          <g>
            <line
              x1={CX - CUP_TOP_HW - 4} y1={std473LineY}
              x2={CX + CUP_TOP_HW + 4} y2={std473LineY}
              stroke="#2C2523" strokeWidth="1" strokeDasharray="4 4" opacity="0.22"
            />
            <text
              x={CX + CUP_TOP_HW + 7} y={std473LineY + 4}
              fontSize="7.5" fill="#2C2523" opacity="0.35"
              fontFamily="Nunito, sans-serif" fontWeight="700"
            >
              473
            </text>
          </g>
        )}

        {/* Cup outline (drawn on top so it clips over fill) */}
        <path
          d={cupOutlinePath}
          fill="none"
          stroke={isWarning ? accent : '#2C2523'}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Rim ellipse */}
        <ellipse
          cx={CX} cy={CUP_TOP_Y}
          rx={CUP_TOP_HW} ry={8}
          fill="#FAF8F5"
          stroke={isWarning ? accent : '#2C2523'}
          strokeWidth="2.8"
        />

        {/* Cup base */}
        <rect
          x={CX - CUP_BOT_HW + 6} y={CUP_BOT_Y}
          width={(CUP_BOT_HW - 6) * 2} height={9}
          rx={4}
          fill={isWarning ? accent : '#2C2523'}
          opacity={0.13}
        />

        {/* Center volume label */}
        {totalVol > 0 && (
          <text
            x={CX} y={(CUP_TOP_Y + CUP_BOT_Y) / 2 + 5}
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={rawFill > 1 ? accent : '#2C2523'}
            fontFamily="Nunito, sans-serif"
            opacity="0.65"
          >
            {Math.round(totalVol)} ml
          </text>
        )}

        {/* Empty state hint */}
        {totalVol === 0 && (
          <text
            x={CX} y={(CUP_TOP_Y + CUP_BOT_Y) / 2 + 5}
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="#2C2523"
            fontFamily="Nunito, sans-serif"
            opacity="0.28"
          >
            add ingredients
          </text>
        )}
      </svg>

      {/* Category legend */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5">
        {CAT_ORDER.filter(cat => grouped[cat] > 0).map(cat => (
          <div key={cat} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: CAT_CONFIG[cat].dot }} />
            <span className="text-[11px] text-[#2C2523]/55 font-bold">
              {CAT_CONFIG[cat].label}
            </span>
            <span className="text-[11px] text-[#2C2523]/35 font-semibold">
              {Math.round(grouped[cat])}
            </span>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="w-full px-1">
        <div className="flex justify-between text-[11px] text-[#2C2523]/42 mb-1.5 font-bold">
          <span>0</span>
          <span className={rawFill > 1 ? 'text-amber-500' : ''}>
            {Math.round(totalVol)} / {maxVol} ml
          </span>
          <span>{maxVol}</span>
        </div>
        <div className="w-full h-2 bg-[#E5E1DA] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${Math.min(clampedFill * 100, 100)}%`,
              backgroundColor: rawFill > 1 ? '#F59E0B' : '#FF6B6B',
            }}
          />
        </div>
      </div>
    </div>
  );
}
