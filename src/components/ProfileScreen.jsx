import { useState } from 'react';
import { InAppReview } from '@capacitor-community/in-app-review';

const DEVICES = ['Ninja Creami', 'Ninja Creami Deluxe', 'Ninja Creami Breeze'];
const UNITS   = ['ml / g', 'fl oz / oz'];
const PRIVACY_URL = 'https://github.com/nielsschnadt/creamilab/blob/main/PRIVACY.md';

const INFO_SHEETS = {
  generated: {
    title: 'How recipes are generated',
    body: "CreamiLab sends your flavour request, chosen texture, and any fridge items or things to avoid to an AI model, which returns a balanced ingredient list sized for your pint. Always review the ingredients before preparing — the AI can make mistakes, especially with quantities or allergens.",
  },
  nutrition: {
    title: 'Nutrition disclaimer',
    body: "Nutrition values are estimates calculated from typical ingredient data and the quantities you enter. They can vary by brand, measurement and preparation method, so don't rely on them for medical or strict dietary decisions.",
  },
};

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
          <span className="text-[14px] text-[#A29D97] truncate max-w-[150px]">{value}</span>
          {onTap && (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#C5C0BB" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg>
          )}
        </div>
      )}
    </button>
  );
}

function EditableRow({ label, value, placeholder, editing, onToggle, onChange }) {
  return (
    <div>
      <Row label={label} value={value?.trim() ? value : 'Not set'} onTap={onToggle} />
      {editing && (
        <div className="px-5 pb-3.5 -mt-1 anim-fade-in">
          <input
            autoFocus
            type="text"
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-[#F8F7F4] rounded-xl px-3.5 py-2.5 text-[13px] text-[#201D1B] placeholder:text-[#C5C0BB] border border-[#E4E0DB] outline-none"
          />
        </div>
      )}
    </div>
  );
}

function InfoSheet({ title, body, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} onClick={onClose}>
      <div
        className="w-full max-w-[390px] rounded-t-[28px] bg-white px-6 pt-6 anim-fade-up"
        style={{ paddingBottom: 'max(32px, env(safe-area-inset-bottom, 32px))' }}
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-[18px] font-bold text-[#201D1B] mb-2">{title}</h3>
        <p className="text-[14px] text-[#706B66] leading-relaxed mb-5">{body}</p>
        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-full text-[14px] font-semibold text-white active:scale-95"
          style={{ backgroundColor: '#F26372' }}
        >
          Got it
        </button>
      </div>
    </div>
  );
}

export default function ProfileScreen({
  avoidItems = '', setAvoidItems,
  dietaryPrefs = '', setDietaryPrefs,
  defaultPintSize = 'standard', setDefaultPintSize,
  onNavigateSetup,
}) {
  const [device, setDevice] = useState(DEVICES[0]);
  const [units, setUnits]   = useState(UNITS[0]);
  const [editing, setEditing] = useState(null); // null | 'diet' | 'avoid'
  const [infoSheet, setInfoSheet] = useState(null); // null | 'generated' | 'nutrition'

  const toggleEditing = (field) => setEditing(e => e === field ? null : field);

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
          <Row label="Default pint size" value={defaultPintSize === 'deluxe' ? 'Deluxe 710 ml' : 'Standard 473 ml'}
            onTap={() => setDefaultPintSize?.(s => s === 'deluxe' ? 'standard' : 'deluxe')} />
        </Section>

        <Section title="Preferences">
          <Row label="Units" value={units} onTap={() => setUnits(u => u === UNITS[0] ? UNITS[1] : UNITS[0])} />
          <EditableRow
            label="Dietary preferences"
            value={dietaryPrefs}
            placeholder="vegan, low-sugar, keto…"
            editing={editing === 'diet'}
            onToggle={() => toggleEditing('diet')}
            onChange={setDietaryPrefs}
          />
          <EditableRow
            label="Ingredients to avoid"
            value={avoidItems}
            placeholder="nuts, dairy, gluten…"
            editing={editing === 'avoid'}
            onToggle={() => toggleEditing('avoid')}
            onChange={setAvoidItems}
          />
        </Section>

        <Section title="Help & setup">
          <Row label="Ninja Creami setup guide" onTap={onNavigateSetup} />
          <Row label="How recipes are generated" onTap={() => setInfoSheet('generated')} />
          <Row label="Nutrition disclaimer" onTap={() => setInfoSheet('nutrition')} />
        </Section>

        <Section title="Account">
          <Row label="Data & privacy" onTap={() => window.open(PRIVACY_URL, '_blank', 'noopener,noreferrer')} />
          <Row label="Rate CreamiLab" onTap={() => { InAppReview.requestReview().catch(() => {}); }} />
        </Section>

        <p className="text-center text-[11px] text-[#C5C0BB] pb-4">
          CreamiLab · Not affiliated with Ninja or SharkNinja
        </p>
      </div>

      {infoSheet && (
        <InfoSheet
          title={INFO_SHEETS[infoSheet].title}
          body={INFO_SHEETS[infoSheet].body}
          onClose={() => setInfoSheet(null)}
        />
      )}
    </div>
  );
}
