import { useState } from 'react';

const TEXTURES = ['Perfect 🤌', 'Creamy 🍦', 'Icy ❄️', 'Grainy 😬'];

export default function SpinRatingModal({ flavor, onSave, onSkip }) {
  const [stars, setStars]     = useState(0);
  const [hovered, setHovered] = useState(0);
  const [texture, setTexture] = useState('');
  const [note, setNote]       = useState('');

  const handleSave = () => {
    if (!stars) return;
    onSave({ stars, texture, note: note.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)' }}>
      <div
        className="w-full max-w-[390px] rounded-t-[32px] bg-[#FAF8F5] px-6 pt-7 anim-fade-up"
        style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom, 32px))' }}
      >
        <div className="text-center mb-5">
          <p className="text-[22px] font-black text-[#2C2523]">How did it turn out? 🍦</p>
          <p className="text-[12px] text-[#2C2523]/40 font-semibold mt-1 truncate">"{flavor}"</p>
        </div>

        {/* Star rating */}
        <div className="flex justify-center gap-3 mb-5">
          {[1,2,3,4,5].map(s => (
            <button
              key={s}
              onClick={() => setStars(s)}
              onMouseEnter={() => setHovered(s)}
              onMouseLeave={() => setHovered(0)}
              className="text-4xl leading-none transition-transform active:scale-90"
            >
              {s <= (hovered || stars) ? '⭐' : '☆'}
            </button>
          ))}
        </div>

        {/* Texture chips */}
        <div className="flex flex-wrap gap-2 justify-center mb-5">
          {TEXTURES.map(t => (
            <button
              key={t}
              onClick={() => setTexture(texture === t ? '' : t)}
              className="px-4 py-2 rounded-full text-[12px] font-black transition-all border active:scale-95"
              style={texture === t
                ? { backgroundColor: '#FF6B6B', color: 'white', borderColor: '#FF6B6B' }
                : { backgroundColor: 'white', color: 'rgba(44,37,35,0.55)', borderColor: '#E8E4DE' }
              }
            >
              {t}
            </button>
          ))}
        </div>

        {/* Note */}
        <input
          type="text"
          placeholder="Any notes? (optional)"
          value={note}
          onChange={e => setNote(e.target.value)}
          maxLength={120}
          className="w-full bg-white rounded-2xl px-4 py-3 text-[13px] font-semibold text-[#2C2523] placeholder:text-[#2C2523]/28 border border-[#E8E4DE] outline-none mb-4"
        />

        <div className="flex gap-3">
          <button onClick={onSkip} className="flex-1 py-3.5 rounded-full bg-[#F0EDE8] text-[13px] font-black text-[#2C2523]/45 active:scale-95">
            Skip
          </button>
          <button
            onClick={handleSave}
            disabled={!stars}
            className="flex-[2] py-3.5 rounded-full text-[14px] font-black text-white active:scale-95 transition-all"
            style={{
              backgroundColor: stars ? '#FF6B6B' : '#E8E4DE',
              boxShadow: stars ? '0 8px 20px rgba(255,107,107,0.35)' : 'none',
            }}
          >
            Log Spin ✓
          </button>
        </div>
      </div>
    </div>
  );
}
