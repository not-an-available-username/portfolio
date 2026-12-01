import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { profile } from '../data/profile';
import { useSystem } from '../lib/system';

/** Brief intro: the alias glitches into existence, then the screen splits open. Skippable. */
export function BootSequence({ onDone }: { onDone: () => void }) {
  const { sfx } = useSystem();
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);
  const skipRef = useRef<HTMLButtonElement>(null);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    setLeaving(true);
    try {
      sessionStorage.setItem('ivy-booted', '1');
    } catch {
      /* ignore */
    }
    window.setTimeout(onDone, 480);
  };

  useEffect(() => {
    skipRef.current?.focus({ preventScroll: true });
    sfx('boot');
    let t = 0;
    document.fonts.ready.then(() => {
      t = window.setTimeout(finish, 1300);
    });
    const onKey = (e: KeyboardEvent) => {
      if (['Escape', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.classList.add('is-locked');
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {!leaving && (
        <motion.div
          className="boot"
          role="dialog"
          aria-label="Intro"
          onClick={finish}
          exit={{ clipPath: ['inset(0 0 0 0)', 'inset(46% 0 46% 0)', 'inset(50% 0 50% 0)'], transition: { duration: 0.45, ease: [0.7, 0, 0.2, 1] } }}
        >
          <div className="boot__grid" aria-hidden="true" />
          <motion.div className="boot__logo" initial={{ opacity: 0, scaleY: 0.05 }} animate={{ opacity: 1, scaleY: [0.05, 1.2, 1] }} transition={{ duration: 0.5, delay: 0.15 }}>
            <span className="t-display glitch is-on" data-text={profile.alias}>
              {profile.alias}
            </span>
          </motion.div>
          <motion.span className="boot__bar" aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, delay: 0.3, ease: 'easeInOut' }} />
          <button
            ref={skipRef}
            className="boot__skip t-label"
            onClick={(e) => {
              e.stopPropagation();
              finish();
            }}
          >
            Skip <kbd>Esc</kbd>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
