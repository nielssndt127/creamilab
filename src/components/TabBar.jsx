// Inline SVG icon paths (SF Symbol–style, 24×24 viewBox)
const ICONS = {
  discover: {
    off: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/></svg>,
    on:  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" opacity=".15"/><path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" fill="currentColor"/></svg>,
  },
  create: {
    off: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>,
    on:  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" opacity=".15"/><path d="M12 8v8M8 12h8" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"/></svg>,
  },
  library: {
    off: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    on:  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0"><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" opacity=".15"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>,
  },
  profile: {
    off: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
    on:  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4" opacity=".15"/><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  },
};

const TABS = [
  { id: 'discover', label: 'Discover' },
  { id: 'create',   label: 'Create'   },
  { id: 'library',  label: 'Library'  },
  { id: 'profile',  label: 'Profile'  },
];

export default function TabBar({ active, onSelect }) {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 max-w-[390px] mx-auto flex items-end border-t"
      style={{
        backgroundColor: 'rgba(248,247,244,0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderColor: '#E4E0DB',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))',
        zIndex: 40,
      }}
    >
      {TABS.map(tab => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onSelect(tab.id)}
            className="flex-1 flex flex-col items-center gap-0.5 pt-2.5 active:opacity-60"
            style={{ color: isActive ? '#F26372' : '#A29D97' }}
          >
            {isActive ? ICONS[tab.id].on : ICONS[tab.id].off}
            <span style={{
              fontSize: '10px',
              fontWeight: isActive ? '600' : '500',
              letterSpacing: '0.01em',
            }}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
