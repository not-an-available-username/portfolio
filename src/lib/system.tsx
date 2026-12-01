import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { play, unlock, type SoundName } from './sound';

export const SCREENS = [
  { id: 'home', label: 'Home' },
  { id: 'profile', label: 'Profile' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
  { id: 'resume', label: 'Resume' },
] as const;

export type ScreenId = (typeof SCREENS)[number]['id'];
export type Phase = 'idle' | 'out' | 'in';

/** Main transition timing (ms): distort → swap → reveal. */
export const T_OUT = 300;
export const T_IN = 420;

type SystemCtx = {
  soundOn: boolean;
  toggleSound: () => void;
  sfx: (name: SoundName) => void;
  reduced: boolean;
  screen: ScreenId;
  phase: Phase;
  go: (id: ScreenId) => void;
  /** previous in-app screen (browser history), or home if the visitor landed here directly */
  back: () => void;
  reboot: () => void;
  bootKey: number;
};

const Ctx = createContext<SystemCtx | null>(null);

function fromHash(): ScreenId {
  const h = location.hash.replace(/^#\/?/, '');
  return (SCREENS.find((s) => s.id === h)?.id ?? 'home') as ScreenId;
}

export function SystemProvider({ children }: { children: ReactNode }) {
  const [soundOn, setSoundOn] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [screen, setScreen] = useState<ScreenId>(fromHash);
  const [phase, setPhase] = useState<Phase>('idle');
  const [bootKey, setBootKey] = useState(0);
  const soundRef = useRef(false);
  const busy = useRef(false);
  const depth = useRef(0); // in-app history entries we pushed
  const screenRef = useRef(screen);
  screenRef.current = screen;

  useEffect(() => {
    let stored = false;
    try {
      stored = localStorage.getItem('ivy-sound') === 'on';
    } catch {
      /* storage unavailable */
    }
    if (!stored) return;
    // browsers block audio until a gesture, so re-arm on the first one
    const arm = () => {
      unlock();
      soundRef.current = true;
      setSoundOn(true);
    };
    window.addEventListener('pointerdown', arm, { once: true });
    return () => window.removeEventListener('pointerdown', arm);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const sfx = useCallback((name: SoundName) => {
    if (soundRef.current) play(name);
  }, []);

  const toggleSound = useCallback(() => {
    const next = !soundRef.current;
    soundRef.current = next;
    setSoundOn(next);
    try {
      localStorage.setItem('ivy-sound', next ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    if (next) {
      unlock();
      play('confirm');
    }
  }, []);

  const swap = useCallback(
    (id: ScreenId, push: boolean) => {
      if (id === screenRef.current || busy.current) return;
      if (push) {
        history.pushState({ screen: id, ivy: true }, '', id === 'home' ? location.pathname + location.search : `#/${id}`);
        depth.current += 1;
      }
      const commit = () => {
        setScreen(id);
        window.scrollTo(0, 0);
      };
      if (reduced) {
        commit();
        return;
      }
      busy.current = true;
      sfx('glitch');
      setPhase('out');
      window.setTimeout(() => {
        commit();
        setPhase('in');
      }, T_OUT);
      window.setTimeout(() => {
        setPhase('idle');
        busy.current = false;
      }, T_OUT + T_IN);
    },
    [reduced, sfx],
  );

  const go = useCallback((id: ScreenId) => swap(id, true), [swap]);
  const back = useCallback(() => {
    if (depth.current > 0 && !busy.current) history.back();
    else swap('home', true);
  }, [swap]);

  // browser back / forward
  useEffect(() => {
    const onPop = () => {
      depth.current = Math.max(0, depth.current - 1);
      const id = fromHash();
      if (busy.current) {
        // land on the right screen even if a transition was mid-flight
        window.setTimeout(() => swap(id, false), T_OUT + T_IN);
      } else swap(id, false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [swap]);

  const reboot = useCallback(() => {
    try {
      sessionStorage.removeItem('ivy-booted');
    } catch {
      /* ignore */
    }
    setBootKey((k) => k + 1);
  }, []);

  const value = useMemo(
    () => ({ soundOn, toggleSound, sfx, reduced, screen, phase, go, back, reboot, bootKey }),
    [soundOn, toggleSound, sfx, reduced, screen, phase, go, back, reboot, bootKey],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSystem() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSystem outside provider');
  return c;
}
