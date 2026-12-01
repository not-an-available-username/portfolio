import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SCREENS, useSystem, type ScreenId } from '../lib/system';

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />
      {on ? <path d="M15 8.5a5 5 0 0 1 0 7M17.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" /> : <path d="M15 9l6 6M21 9l-6 6" stroke="currentColor" strokeWidth="2" />}
    </svg>
  );
}

/** Persistent controls: home button (inner screens), sound toggle, screen menu, keyboard shortcuts. */
export function ScreenChrome() {
  const { screen, go, back, soundOn, toggleSound, reboot } = useSystem();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || el.closest('input, textarea, [contenteditable]') || document.body.hasAttribute('data-modal-open')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= SCREENS.length) go(SCREENS[n - 1].id);
      else if (e.key === 'Escape' && !open && screen !== 'home') go('home');
      else if (e.key.toLowerCase() === 'm') toggleSound();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, toggleSound, screen, open]);

  useEffect(() => {
    document.body.classList.toggle('is-locked', open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const pick = (id: ScreenId) => {
    setOpen(false);
    go(id);
  };

  return (
    <>
      <AnimatePresence>
        {screen !== 'home' && (
          <motion.button
            className="homebtn"
            onClick={back}
            aria-label="Back"
            initial={{ x: -120 }}
            animate={{ x: 0 }}
            exit={{ x: -120 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <span aria-hidden="true">◀</span> <span className="t-display">Back</span>
          </motion.button>
        )}
      </AnimatePresence>

      <div className="ctrl">
        <button className={`ctrl__sound ${soundOn ? 'is-on' : ''}`} onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Mute sound' : 'Turn sound on'}>
          <SoundIcon on={soundOn} />
          <span className="ctrl__eq" aria-hidden="true">
            <i /><i /><i /><i />
          </span>
        </button>
        <button className="ctrl__menu" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
          <span /><span /><span />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mnav"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }}
            animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}
            exit={{ clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)' }}
            transition={{ duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
          >
            <div className="mnav__slab" aria-hidden="true" />
            <button className="mnav__close t-label" onClick={() => setOpen(false)} autoFocus>
              Close ✕
            </button>
            <ol className="mnav__list">
              {SCREENS.map((s, i) => (
                <motion.li key={s.id} initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05 }}>
                  <button className={`mnav__item ${s.id === screen ? 'is-active' : ''}`} onClick={() => pick(s.id)} aria-current={s.id === screen ? 'page' : undefined} style={{ ['--r' as string]: `${i % 2 ? 2 : -2}deg` }}>
                    <span className="t-mono">0{i + 1}</span>
                    <span className="t-display">{s.label}</span>
                  </button>
                </motion.li>
              ))}
            </ol>
            <button
              className="mnav__reboot t-mono"
              onClick={() => {
                setOpen(false);
                reboot();
              }}
            >
              ↻ Replay intro
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
