import { useMemo } from 'react';
import { useSystem } from '../../lib/system';

/**
 * Overlay for screen changes. Phase "out": tearing bars + RGB split (applied to the screen host
 * via CSS) ending in an accent flash. Phase "in": scan line sweeps while the new screen is revealed.
 */
export function ScreenTransition() {
  const { phase, screen } = useSystem();
  const bars = useMemo(
    () =>
      Array.from({ length: 9 }, () => ({
        top: Math.random() * 96,
        h: 1 + Math.random() * 7,
        dx: (Math.random() - 0.5) * 60,
        c: Math.random(),
      })),
    // new tear pattern each transition
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phase === 'out'],
  );
  if (phase === 'idle') return null;
  return (
    <div className={`strans strans--${phase}`} aria-hidden="true" data-to={screen}>
      {phase === 'out' && (
        <>
          {bars.map((b, i) => (
            <span
              key={i}
              className={`strans__bar ${b.c < 0.33 ? 'is-y' : b.c < 0.6 ? 'is-c' : 'is-k'}`}
              style={{ top: `${b.top}%`, height: `${b.h}%`, ['--dx' as string]: `${b.dx}px`, animationDelay: `${i * 18}ms` }}
            />
          ))}
          <span className="strans__flash" />
        </>
      )}
      {phase === 'in' && <span className="strans__scan" />}
    </div>
  );
}
