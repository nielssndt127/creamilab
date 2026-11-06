import { useState } from 'react';

const SETUP_KEY = 'creamilab_setup';

export function getSetupProgress() {
  try {
    const raw = localStorage.getItem(SETUP_KEY);
    return raw ? JSON.parse(raw) : { completed: [] };
  } catch {
    return { completed: [] };
  }
}

function markStepComplete(index) {
  const progress = getSetupProgress();
  if (!progress.completed.includes(index)) {
    progress.completed.push(index);
    try { localStorage.setItem(SETUP_KEY, JSON.stringify(progress)); } catch {}
  }
  return progress;
}

const STEPS = [
  {
    emoji: '🥛',
    title: 'Fill your pint',
    body: 'Pour your recipe ingredients into a Ninja Creami pint container. Fill to the max-fill line — leave about ½ inch of headspace at the top so there\'s room for expansion.',
    tip: 'Blending liquid ingredients first gives you a smoother, lump-free result.',
  },
  {
    emoji: '❄️',
    title: 'Freeze for 24 hours',
    body: 'Seal the pint with its lid and freeze upright for at least 24 hours. The base must be completely solid — soft spots cause uneven processing.',
    tip: 'Leave it for 24–48 h for the creamiest texture. The longer the better.',
  },
  {
    emoji: '🌀',
    title: 'Process on your Creami',
    body: 'Remove the pint 5 minutes before spinning so the outer edge softens slightly. Lock it into the outer bowl, attach the lid & paddle, and select your program.',
    tip: 'If the result is crumbly, hit Re-spin for 30 seconds — that\'s all it usually needs.',
  },
  {
    emoji: '🍦',
    title: 'Add mix-ins (optional)',
    body: 'Want chunks? Use a spoon to hollow a small hole in the centre, drop in your mix-ins (chocolate chips, cookie pieces, fruit), then run the Mix-in program.',
    tip: 'Keep mix-ins to about ¼ cup so the machine can fold them in evenly.',
  },
];

export default function SetupGuideScreen({ onBack }) {
  const [stepIndex, setStepIndex] = useState(() => {
    const { completed } = getSetupProgress();
    // Resume from first incomplete step
    for (let i = 0; i < STEPS.length; i++) {
      if (!completed.includes(i)) return i;
    }
    return STEPS.length - 1; // all done, show last step
  });
  const [completed, setCompleted] = useState(() => getSetupProgress().completed);

  const isComplete = (i) => completed.includes(i);
  const allDone = completed.length >= STEPS.length;

  const handleMarkDone = () => {
    const progress = markStepComplete(stepIndex);
    setCompleted([...progress.completed]);
    if (stepIndex < STEPS.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const step = STEPS[stepIndex];

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F8F7F4]"
      style={{ paddingTop: 'max(52px, env(safe-area-inset-top, 52px))' }}
    >
      {/* Nav bar */}
      <div className="flex items-center justify-between px-5 mb-6">
        <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-[#E4E0DB] active:scale-90">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#201D1B" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        </button>
        <span className="text-[13px] font-medium text-[#A29D97]">
          {completed.length} of {STEPS.length} complete
        </span>
        <div className="w-9" />
      </div>

      {/* Header */}
      <div className="px-5 mb-5">
        <h2 className="text-[22px] font-bold text-[#201D1B]">Set up your Creami</h2>
        <p className="text-[14px] text-[#706B66] mt-1">Four steps to your first perfect pint.</p>
        {/* Progress bar */}
        <div className="mt-3 h-1.5 rounded-full bg-[#E4E0DB] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#F26372] transition-all duration-500"
            style={{ width: `${(completed.length / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Step pills */}
      <div className="flex gap-2 px-5 mb-6 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {STEPS.map((s, i) => (
          <button
            key={i}
            onClick={() => setStepIndex(i)}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all active:scale-95"
            style={{
              backgroundColor: stepIndex === i ? '#F26372' : isComplete(i) ? '#D1FAE5' : '#F1EFEB',
              color: stepIndex === i ? 'white' : isComplete(i) ? '#065F46' : '#706B66',
            }}
          >
            {isComplete(i) && stepIndex !== i ? '✓ ' : `${i + 1}. `}{s.title}
          </button>
        ))}
      </div>

      {/* Step card */}
      <div className="flex-1 px-5">
        <div key={stepIndex} className="bg-white rounded-[20px] p-5 anim-fade-up" style={{ border: '1px solid #E4E0DB' }}>
          {/* Emoji hero */}
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl mb-4"
            style={{ backgroundColor: '#FFF4F5' }}>
            {step.emoji}
          </div>

          <h3 className="text-[18px] font-bold text-[#201D1B] mb-2">{step.title}</h3>
          <p className="text-[14px] text-[#706B66] leading-relaxed">{step.body}</p>

          {/* Tip */}
          <div className="mt-4 flex gap-2.5 bg-[#FFF4F5] rounded-xl px-3.5 py-3">
            <span className="text-[14px] flex-shrink-0">💡</span>
            <p className="text-[12px] text-[#706B66] leading-snug">{step.tip}</p>
          </div>

          {/* Mark done / already done */}
          {isComplete(stepIndex) ? (
            <div className="mt-5 flex items-center gap-2 justify-center">
              <span className="text-[13px] font-semibold text-[#10B981]">✓ Step complete</span>
            </div>
          ) : (
            <button
              onClick={handleMarkDone}
              className="mt-5 w-full py-3.5 rounded-full text-[15px] font-semibold text-white active:scale-95 transition-transform"
              style={{ backgroundColor: '#F26372', boxShadow: '0 8px 24px rgba(242,99,114,0.28)' }}
            >
              {stepIndex < STEPS.length - 1 ? 'Got it — next step →' : 'Done! I\'m ready to spin'}
            </button>
          )}
        </div>

        {/* All done state */}
        {allDone && (
          <div className="mt-4 bg-white rounded-2xl px-4 py-4 text-center anim-fade-up" style={{ border: '1px solid #E4E0DB' }}>
            <p className="text-[20px] mb-1">🎉</p>
            <p className="text-[14px] font-semibold text-[#201D1B]">You're all set!</p>
            <p className="text-[12px] text-[#706B66] mt-0.5">Head back to Discover and make your first pint.</p>
            <button
              onClick={onBack}
              className="mt-3 px-5 py-2 rounded-full text-[13px] font-semibold text-white active:scale-95"
              style={{ backgroundColor: '#F26372' }}
            >
              Start creating
            </button>
          </div>
        )}
      </div>

      <div style={{ height: 'max(32px, env(safe-area-inset-bottom, 32px))' }} />
    </div>
  );
}
