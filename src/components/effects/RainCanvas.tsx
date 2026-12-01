import { useEffect, useRef } from 'react';

type Drop = { x: number; y: number; len: number; speed: number; color: string; w: number };
type Mote = { x: number; y: number; r: number; vy: number; vx: number; a: number; color: string };

/** Slanted neon-tinted rain + slow drifting motes. Pauses when tab is hidden. */
export function RainCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0;
    let h = 0;
    let drops: Drop[] = [];
    let motes: Mote[] = [];
    let raf = 0;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const wind = -0.22;

    const colorFor = () => {
      const r = Math.random();
      if (r < 0.06) return 'rgba(0,240,255,0.55)';
      if (r < 0.1) return 'rgba(255,42,109,0.5)';
      return `rgba(190,205,235,${0.12 + Math.random() * 0.22})`;
    };
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(380, Math.round((w * h) / 5200));
      drops = Array.from({ length: n }, () => ({
        x: Math.random() * (w + 200),
        y: Math.random() * h,
        len: 10 + Math.random() * 22,
        speed: 700 + Math.random() * 700,
        color: colorFor(),
        w: Math.random() < 0.15 ? 1.4 : 0.8,
      }));
      motes = Array.from({ length: Math.min(46, Math.round(w / 34)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.6 + Math.random() * 1.8,
        vy: -(6 + Math.random() * 16),
        vx: (Math.random() - 0.5) * 8,
        a: Math.random() * Math.PI * 2,
        color: Math.random() < 0.5 ? '0,240,255' : Math.random() < 0.5 ? '255,42,109' : '252,238,9',
      }));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      for (const d of drops) {
        d.y += d.speed * dt;
        d.x += d.speed * wind * dt;
        if (d.y > h + 30 || d.x < -40) {
          d.y = -30 - Math.random() * 100;
          d.x = Math.random() * (w + 200);
        }
        ctx.strokeStyle = d.color;
        ctx.lineWidth = d.w;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * wind, d.y - d.len);
        ctx.stroke();
      }
      for (const m of motes) {
        m.a += dt;
        m.y += m.vy * dt;
        m.x += (m.vx + Math.sin(m.a) * 6) * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        const alpha = 0.35 + Math.sin(m.a * 2) * 0.25;
        ctx.fillStyle = `rgba(${m.color},${alpha})`;
        ctx.shadowColor = `rgba(${m.color},0.9)`;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(frame);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} className="rain-canvas" aria-hidden="true" />;
}
