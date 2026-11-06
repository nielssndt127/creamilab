import { useState, useEffect } from 'react';
import { getFreezerPints, addToFreezer, removeFromFreezer, getReadyStatus, formatTimeLeft } from '../utils/freezer';

function PintCard({ pint, onRemove }) {
  const [status, setStatus] = useState(() => getReadyStatus(pint));

  useEffect(() => {
    const id = setInterval(() => setStatus(getReadyStatus(pint)), 60_000);
    return () => clearInterval(id);
  }, [pint]);

  const { isReady, hoursLeft, progress } = status;

  return (
    <div
      className="bg-white rounded-[20px] p-4 mb-3 shadow-sm border border-[#EEE] overflow-hidden relative"
      style={{ borderLeft: `4px solid ${isReady ? '#34D399' : '#93C5FD'}` }}
    >
      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#F0F0F0]">
        <div
          className="h-full transition-all duration-1000"
          style={{
            width: `${progress * 100}%`,
            backgroundColor: isReady ? '#34D399' : '#93C5FD',
          }}
        />
      </div>

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-black text-[#2C2523] truncate">{pint.flavor}</p>
          {pint.modes?.length > 0 && (
            <p className="text-[11px] font-semibold text-[#2C2523]/40 mt-0.5">
              {pint.modes.join(' · ')}
            </p>
          )}
          <div className="mt-2 flex items-center gap-2">
            {isReady ? (
              <span className="inline-flex items-center gap-1 text-[12px] font-black text-[#34D399]">
                ✅ Ready to spin!
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#93C5FD]">
                ❄️ {formatTimeLeft(hoursLeft)}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => onRemove(pint.id)}
          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-[#FFF0F0] text-[#FF6B6B] text-[14px] active:scale-90 transition-transform"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default function FreezerScreen({ onBack }) {
  const [pints, setPints] = useState(() => getFreezerPints());
  const [showAdd, setShowAdd] = useState(false);
  const [flavor, setFlavor]   = useState('');
  const [hours, setHours]     = useState('24');

  const handleRemove = (id) => {
    setPints(removeFromFreezer(id));
  };

  const ready  = pints.filter(p => getReadyStatus(p).isReady);
  const frozen = pints.filter(p => !getReadyStatus(p).isReady);

  return (
    <div className="flex flex-col h-full bg-[#FAF8F5]">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-14 pb-4">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white shadow-sm border border-[#EEE] flex items-center justify-center text-[14px] active:scale-90 transition-transform"
        >
          ←
        </button>
        <div className="flex-1">
          <h1 className="text-[22px] font-black text-[#2C2523]">Freezer ❄️</h1>
          <p className="text-[11px] font-semibold text-[#2C2523]/40">{pints.length} pint{pints.length !== 1 ? 's' : ''} tracked</p>
        </div>
      </div>

      {/* Pint list */}
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        {pints.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-6xl mb-4">🧊</span>
            <p className="text-[16px] font-black text-[#2C2523]/40">Nothing in the freezer yet</p>
            <p className="text-[12px] font-semibold text-[#2C2523]/25 mt-1">Add a pint to track when it's ready</p>
          </div>
        ) : (
          <>
            {ready.length > 0 && (
              <>
                <p className="text-[11px] font-black text-[#34D399] uppercase tracking-widest mb-2">Ready to spin</p>
                {ready.map(p => <PintCard key={p.id} pint={p} onRemove={handleRemove} />)}
              </>
            )}
            {frozen.length > 0 && (
              <>
                <p className="text-[11px] font-black text-[#93C5FD] uppercase tracking-widest mt-4 mb-2">Freezing</p>
                {frozen.map(p => <PintCard key={p.id} pint={p} onRemove={handleRemove} />)}
              </>
            )}
          </>
        )}
      </div>

      {/* Add pint button */}
      <div className="px-5" style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom, 24px))' }}>
        {!showAdd ? (
          <button
            onClick={() => setShowAdd(true)}
            className="w-full py-4 rounded-full bg-[#2C2523] text-white text-[14px] font-black active:scale-95 transition-transform shadow-lg"
          >
            + Add Pint
          </button>
        ) : (
          <div className="bg-white rounded-[24px] p-5 shadow-lg border border-[#EEE]">
            <p className="text-[14px] font-black text-[#2C2523] mb-3">Add to freezer</p>
            <input
              type="text"
              placeholder="Flavor name…"
              value={flavor}
              onChange={e => setFlavor(e.target.value)}
              className="w-full bg-[#FAF8F5] rounded-2xl px-4 py-3 text-[13px] font-semibold text-[#2C2523] outline-none border border-[#E8E4DE] mb-3"
            />
            <div className="flex gap-2 mb-4">
              {[4, 8, 12, 24].map(h => (
                <button
                  key={h}
                  onClick={() => setHours(String(h))}
                  className="flex-1 py-2 rounded-full text-[12px] font-black border transition-all active:scale-95"
                  style={hours === String(h)
                    ? { backgroundColor: '#2C2523', color: 'white', borderColor: '#2C2523' }
                    : { backgroundColor: 'transparent', color: 'rgba(44,37,35,0.5)', borderColor: '#E8E4DE' }
                  }
                >
                  {h}h
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setShowAdd(false); setFlavor(''); }}
                className="flex-1 py-3 rounded-full bg-[#F0EDE8] text-[13px] font-black text-[#2C2523]/45 active:scale-95"
              >
                Cancel
              </button>
              <button
                disabled={!flavor.trim()}
                onClick={() => {
                  if (!flavor.trim()) return;
                  addToFreezer({ flavor: flavor.trim(), modes: [], readyHours: Number(hours) });
                  setPints(getFreezerPints());
                  setFlavor('');
                  setShowAdd(false);
                }}
                className="flex-[2] py-3 rounded-full text-[14px] font-black text-white active:scale-95 transition-all"
                style={{
                  backgroundColor: flavor.trim() ? '#2C2523' : '#E8E4DE',
                }}
              >
                Add ❄️
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
