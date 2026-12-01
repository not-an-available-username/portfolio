import { useEffect, useState, type ReactElement } from 'react';
import { MotionConfig } from 'motion/react';
import { SystemProvider, useSystem, type ScreenId } from './lib/system';
import { useSceneVars } from './hooks/useSceneVars';
import { useAtmosphere } from './hooks/useAtmosphere';
import { NightCity } from './components/city/NightCity';
import { RainCanvas } from './components/effects/RainCanvas';
import { WindowDrops } from './components/effects/WindowDrops';
import { ScreenFX } from './components/effects/ScreenFX';
import { CustomCursor } from './components/effects/CustomCursor';
import { ScreenTransition } from './components/effects/ScreenTransition';
import { BootSequence } from './components/BootSequence';
import { ScreenChrome } from './components/ScreenChrome';
import { Home } from './sections/Home';
import { Profile } from './sections/Profile';
import { Skills } from './sections/Skills';
import { Projects } from './sections/Projects';
import { Experience } from './sections/Experience';
import { Contact } from './sections/Contact';
import { Resume } from './sections/Resume';

function shouldBoot(reduced: boolean, screen: ScreenId) {
  if (reduced || screen !== 'home') return false;
  try {
    return sessionStorage.getItem('ivy-booted') !== '1';
  } catch {
    return true;
  }
}


function Shell() {
  const { reduced, bootKey, screen, phase, go } = useSystem();
  const [booting, setBooting] = useState(() => shouldBoot(reduced, screen));
  useSceneVars(!reduced);
  useAtmosphere();

  useEffect(() => {
    if (bootKey === 0) return;
    if (screen !== 'home') go('home');
    setBooting(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bootKey]);

  useEffect(() => {
    document.title = 'IVY — Portfolio';
    document.documentElement.dataset.screen = screen;
    // move focus to the new screen's heading for keyboard / screen-reader users
    if (phase !== 'out') document.querySelector<HTMLElement>('.screen-host h1')?.focus({ preventScroll: true });
  }, [screen, phase]);

  const screens: Record<ScreenId, ReactElement> = {
    home: <Home key={`home-${bootKey}`} ready={!booting} />,
    profile: <Profile />,
    skills: <Skills />,
    projects: <Projects />,
    experience: <Experience />,
    contact: <Contact />,
    resume: <Resume />,
  };

  return (
    <>
      <NightCity />
      {!reduced && <RainCanvas />}
      <WindowDrops animate={!reduced} />
      {booting && <BootSequence key={bootKey} onDone={() => setBooting(false)} />}
      <ScreenChrome />
      <main className={`screen-host is-${phase}`} key={screen}>
        {screens[screen]}
      </main>
      <ScreenTransition />
      <ScreenFX />
      <CustomCursor />
      {/* RGB channel split used during transitions */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="rgbsplit" x="-5%" y="0" width="110%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx="-12" result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="b" dx="12" result="b2" />
          <feBlend in="r2" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b2" mode="screen" />
        </filter>
      </svg>
    </>
  );
}

export default function App() {
  return (
    <SystemProvider>
      <MotionConfig reducedMotion="user">
        <Shell />
      </MotionConfig>
    </SystemProvider>
  );
}
