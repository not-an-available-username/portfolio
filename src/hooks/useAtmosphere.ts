import { useEffect } from 'react';

/**
 * Night City lighting follows the visitor's local clock.
 * Writes --day, --dusk, --night (weights summing to 1) on :root; CSS layers in the city read them.
 *   05:00–10:00  night → day (gradual)
 *   10:00–16:00  day
 *   16:00–17:30  day → sunset,  17:30–19:00  sunset → night   (no jump at 19:00)
 *   19:00–05:00  night
 * Re-evaluated every minute, so a page left open crosses transitions smoothly.
 * Testing: add ?time=18:15 to the URL to preview a time of day.
 */
export function atmosphereAt(minutes: number) {
  const h = minutes / 60;
  const ramp = (a: number, b: number) => Math.min(1, Math.max(0, (h - a) / (b - a)));
  const ease = (t: number) => t * t * (3 - 2 * t);
  let day = 0;
  let dusk = 0;
  if (h >= 5 && h < 10) day = ease(ramp(5, 10));
  else if (h >= 10 && h < 16) day = 1;
  else if (h >= 16 && h < 17.5) {
    const t = ease(ramp(16, 17.5));
    day = 1 - t;
    dusk = t;
  } else if (h >= 17.5 && h < 19) dusk = 1 - ease(ramp(17.5, 19));
  return { day, dusk, night: Math.max(0, 1 - day - dusk) };
}

function nowMinutes() {
  const q = new URLSearchParams(location.search).get('time');
  const m = q?.match(/^(\d{1,2}):?(\d{2})?$/);
  if (m) return (Number(m[1]) % 24) * 60 + Number(m[2] ?? 0);
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

export function useAtmosphere() {
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const a = atmosphereAt(nowMinutes());
      root.style.setProperty('--day', a.day.toFixed(3));
      root.style.setProperty('--dusk', a.dusk.toFixed(3));
      root.style.setProperty('--night', a.night.toFixed(3));
      root.dataset.tod = a.day > 0.5 ? 'day' : a.dusk > 0.5 ? 'dusk' : 'night';
    };
    apply();
    const id = window.setInterval(apply, 60_000);
    const onVis = () => !document.hidden && apply();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
}
