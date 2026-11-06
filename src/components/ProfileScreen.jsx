import { useState } from 'react';

const DEVICES = ['Ninja Creami', 'Ninja Creami Deluxe', 'Ninja Creami Breeze'];
const UNITS   = ['ml / g', 'fl oz / oz'];

function Section({ title, children }) {
  return (
    <div className="mb-5">
      <p className="text-[11px] font-semibold text-[#A29D97] uppercase tracking-wide px-5 mb-2">{title}</p>
      <div className="bg-white border-t border-b border-[#E4E0DB] divide-y divide-[#F1EFEB]">
        {children}
      </div>
    </div>
  );
}

function Row({ label, value, onTap, danger }) {
  return (
    <button
      className="w-full flex items-center justify-between px-5 py-3.5 text-left active:bg-[#F8F7F4]"
      onClick={onTap}
    >
      <span className="text-[15px]" style={{ color: danger ? '#D95061' : '#201D1B' }}>{label}</span>
      {value !== undefined && (
        <div className="flex items-center gap-2">
          <span className="text-[14px] text-[#A29D97]">{value}</span>
          {onTap && (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#C5C0BB" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg>
          )}
        </div>
      )}
    </button>
  );
}

export default function ProfileScreen() {
  const [device, setDevice] = useState(DEVICES[0]);
  const [units, setUnits]   = useState(UNITS[0]);

  return (
    <div className="flex flex-col h-full bg-[#F8F7F4]">

      {/* Header */}
      <div
        className="px-5"
        style={{ paddingTop: 'max(56px, env(safe-area-inset-top, 56px))', paddingBottom: '16px' }}
      >
        <h1 className="text-[22px] font-bold text-[#201D1B]">Profile</h1>
      </div>

      <div className="flex-1 overflow-y-auto scroll-ios pb-28">

        {/* Plan status */}
        <div className="mx-5 mb-5">
          <div
            className="rounded-2xl px-5 py-4"
            style={{ backgroundColor: '#F8F7F4', border: '1px solid #E4E0DB' }}
          >
            <p className="text-[12px] font-semibold text-[#A29D97] mb-0.5">CreamiLab</p>
            <p className="text-[16px] font-bold text-[#201D1B]">Unlimited recipes — always free</p>
          </div>
        </div>

        <Section title="Device">
          <Row label="Creami model" value={device} onTap={() => {
            const idx = DEVICES.indexOf(device);
            setDevice(DEVICES[(idx + 1) % DEVICES.length]);
          }} />
          <Row label="Default pint size" value="Standard 473 ml" onTap={() => {}} />
        </Section>

        <Section title="Preferences">
          <Row label="Units" value={units} onTap={() => setUnits(u => u === UNITS[0] ? UNITS[1] : UNITS[0])} />
          <Row label="Dietary preferences" value="Not set" onTap={() => {}} />
          <Row label="Ingredients to avoid" value="Not set" onTap={() => {}} />
        </Section>

        <Section title="Help & setup">
          <Row label="Ninja Creami setup guide" onTap={() => {}} />
          <Row label="How recipes are generated" onTap={() => {}} />
          <Row label="Nutrition disclaimer" onTap={() => {}} />
        </Section>

        <Section title="Account">
          <Row label="Data & privacy" onTap={() => {}} />
          <Row label="Rate CreamiLab" onTap={() => {}} />
        </Section>

        <p className="text-center text-[11px] text-[#C5C0BB] pb-4">
          CreamiLab · Not affiliated with Ninja or SharkNinja
        </p>
      </div>
    </div>
  );
}
