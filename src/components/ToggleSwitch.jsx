export default function ToggleSwitch({ active, onChange, size = 'md' }) {
  const dims = size === 'sm'
    ? { track: 'w-9 h-5', thumb: 'w-3.5 h-3.5', on: 'translate-x-4' }
    : { track: 'w-12 h-6', thumb: 'w-5 h-5', on: 'translate-x-6' };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={e => { e.stopPropagation(); onChange(!active); }}
      className={`toggle-track relative flex-shrink-0 rounded-full focus:outline-none ${dims.track} ${
        active ? 'bg-[#FF6B6B]' : 'bg-[#E5E1DA]'
      }`}
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
      <span
        className={`toggle-thumb absolute top-0.5 left-0.5 bg-white rounded-full shadow-sm ${dims.thumb} ${
          active ? dims.on : 'translate-x-0'
        }`}
      />
    </button>
  );
}
