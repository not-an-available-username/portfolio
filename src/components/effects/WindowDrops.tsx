import { useEffect, useRef } from 'react';

/**
 * Rain on the glass between the viewer and Night City.
 *  - mostly tiny stationary droplets, a few medium/large ones, irregular spacing
 *  - every few seconds a single heavier drop slowly slides, wobbling, leaving tiny residue; it merges with drops it touches
 *  - soft lens-like rendering with restrained neon tints, no outlines
 *  - droplets over text, UI or the character's face are not drawn (re-checked on layout changes, not every frame)
 * The canvas only animates while a drop is sliding; otherwise it is a still image.
 */
type Drop = { x: number; y: number; r: number; tint: string; hl: boolean; hidden: boolean };
type Slider = { d: Drop; vy: number; hold: number; wob: number; travelled: number; limit: number; lastResidue: number };

const TINTS = ['252,238,9', '255,42,109', '0,200,230', '205,190,230', '205,190,230', '205,190,230'];
const CONTENT =
  'p,h1,h2,h3,li,a,button,img,input,textarea,label,canvas.wave,iframe,video,.slide,.record,.rack,.diag,.msg,.caller,.navbtn,.edu__item,.resume__doc,.mnav,.sec-head,.home__id,.homebtn,.ctrl,.speech';

export function WindowDrops({ animate = true }: { animate?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let drops: Drop[] = [];
    const sliders: Slider[] = [];
    let raf = 0;
    let last = 0;
    let idleTimer = 0;
    let checkTimer = 0;
    let faces: { left: number; right: number; top: number; bottom: number }[] = [];

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const tint = () => TINTS[(Math.random() * TINTS.length) | 0];
    const place = (n: number, rMin: number, rMax: number, minGap: number, skew = 1) => {
      for (let i = 0, tries = 0; i < n && tries < n * 30; tries++) {
        const r = rMin + Math.pow(Math.random(), skew) * (rMax - rMin);
        const x = Math.random() * w;
        const y = Math.random() * h;
        if (drops.some((d) => (d.x - x) ** 2 + (d.y - y) ** 2 < (d.r + r + minGap) ** 2)) continue;
        drops.push({ x, y, r, tint: tint(), hl: r > 2.4 && Math.random() < 0.7, hidden: false });
        i++;
      }
    };
    const seed = () => {
      drops = [];
      sliders.length = 0;
      const area = w * h;
      place(Math.round(area / 9000), 0.5, 1.6, 2, 1.6); // tiny, most barely visible
      place(Math.round(area / 70000), 2, 3.6, 10); // medium
      place(Math.round(area / 260000) + 2, 4.2, 6.5, 24); // a few large
    };

    const isContent = (x: number, y: number) => {
      if (faces.some((f) => x > f.left && x < f.right && y > f.top && y < f.bottom)) return true; // keep her face clear
      const el = document.elementFromPoint(x, y);
      return !!el?.closest(CONTENT);
    };
    const recheck = () => {
      faces = Array.from(document.querySelectorAll('.ivy__eye')).map((e) => {
        const r = e.getBoundingClientRect();
        const pad = Math.max(40, r.width * 2.2);
        return { left: r.left - pad, right: r.right + pad, top: r.top - pad, bottom: r.bottom + pad * 1.4 };
      });
      for (const d of drops) d.hidden = isContent(d.x, d.y);
      draw();
    };
    const scheduleCheck = () => {
      clearTimeout(checkTimer);
      checkTimer = window.setTimeout(recheck, 150);
    };

    const drawDrop = (d: Drop) => {
      const { x, y, r } = d;
      if (r < 1.7) {
        // tiny: a soft speck of refracted light
        const g = ctx.createRadialGradient(x, y - r * 0.3, 0, x, y, r * 1.3);
        g.addColorStop(0, `rgba(${d.tint},0.32)`);
        g.addColorStop(0.6, 'rgba(255,255,255,0.08)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.3, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      const ry = r * 1.08;
      // shadow side — glass drops darken where they bend light away
      const sh = ctx.createRadialGradient(x, y - r * 0.35, r * 0.4, x, y, ry * 1.05);
      sh.addColorStop(0, 'rgba(0,0,0,0)');
      sh.addColorStop(0.8, 'rgba(4,6,12,0.18)');
      sh.addColorStop(1, 'rgba(4,6,12,0.32)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // lens body: neon light gathered toward the bottom of the drop (inverted refraction)
      const body = ctx.createLinearGradient(x, y - ry, x, y + ry);
      body.addColorStop(0, 'rgba(255,255,255,0.02)');
      body.addColorStop(0.55, `rgba(${d.tint},0.08)`);
      body.addColorStop(1, `rgba(${d.tint},0.30)`);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.9, ry * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      // caustic crescent at the bottom of larger drops
      if (r > 3.8) {
        ctx.strokeStyle = `rgba(${d.tint},0.28)`;
        ctx.lineWidth = Math.max(0.8, r * 0.16);
        ctx.beginPath();
        ctx.ellipse(x, y + r * 0.08, r * 0.62, ry * 0.7, 0, Math.PI * 0.18, Math.PI * 0.82);
        ctx.stroke();
      }
      // small specular highlight on selected drops
      if (d.hl) {
        const hx = x - r * 0.34;
        const hy = y - ry * 0.42;
        const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 0.32);
        hg.addColorStop(0, 'rgba(255,255,255,0.7)');
        hg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(hx, hy, r * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = () => {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      for (const d of drops) if (!d.hidden) drawDrop(d);
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      recheck();
    };

    // ---- the occasional sliding drop ----
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const startSlide = () => {
      const pool = drops.filter((d) => d.r >= 2.6 && !d.hidden && !sliders.some((s) => s.d === d) && d.y < h * 0.75);
      if (!pool.length) return;
      const d = pool[(Math.random() * pool.length) | 0];
      sliders.push({ d, vy: 0, hold: 0, wob: Math.random() * 10, travelled: 0, limit: rand(60, 260), lastResidue: d.y });
      last = 0;
      kick();
    };
    function step(now: number) {
      raf = 0;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (document.hidden) return;
      for (let i = sliders.length - 1; i >= 0; i--) {
        const s = sliders[i];
        const d = s.d;
        if (s.hold > 0) s.hold -= dt;
        else {
          s.vy = Math.min(s.vy + 30 * dt, 10 + d.r * 4.5); // slow
          if (Math.random() < 0.01) s.hold = rand(0.3, 1.4); // catches on the glass
        }
        const dy = s.hold > 0 ? 0 : s.vy * dt;
        d.y += dy;
        s.wob += dt * 2.2;
        d.x += Math.sin(s.wob) * 0.12 + Math.sin(s.wob * 2.7) * 0.05;
        s.travelled += dy;
        // a few tiny residue droplets behind it
        if (d.y - s.lastResidue > rand(9, 22)) {
          s.lastResidue = d.y;
          d.r *= 0.985;
          const rx = d.x + rand(-0.8, 0.8);
          const ry = d.y - d.r * 1.4;
          drops.push({ x: rx, y: ry, r: rand(0.5, 1.1), tint: d.tint, hl: false, hidden: isContent(rx, ry) });
        }
        // merge with anything it touches
        for (const o of drops) {
          if (o === d || sliders.some((q) => q.d === o)) continue;
          if ((o.x - d.x) ** 2 + (o.y - d.y) ** 2 < (o.r + d.r) ** 2 * 0.7) {
            d.r = Math.min(7.5, Math.sqrt(d.r * d.r + o.r * o.r));
            o.r = 0;
            s.vy += 4;
          }
        }
        drops = drops.filter((o) => o.r > 0);
        d.hidden = isContent(d.x, d.y);
        if (s.travelled > s.limit || d.y > h + 10 || d.r < 1.8) {
          sliders.splice(i, 1);
          if (d.y > h + 10) drops = drops.filter((o) => o !== d);
        }
      }
      draw();
      if (sliders.length) kick();
    }
    const schedule = () => {
      idleTimer = window.setTimeout(() => {
        if (!document.hidden && animate && sliders.length < 2) startSlide();
        // keep density steady: a fresh droplet lands now and then
        if (drops.length < (w * h) / 8500) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          drops.push({ x, y, r: rand(0.6, 2.8), tint: tint(), hl: Math.random() < 0.5, hidden: isContent(x, y) });
          draw();
        }
        schedule();
      }, rand(2600, 6500));
    };

    const onPop = () => window.setTimeout(recheck, 800);
    resize();
    schedule();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('popstate', onPop);
    const mo = new MutationObserver(scheduleCheck);
    mo.observe(document.querySelector('main') ?? document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idleTimer);
      clearTimeout(checkTimer);
      mo.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('popstate', onPop);
    };
  }, [animate]);

  return <canvas ref={ref} className="window-drops" aria-hidden="true" />;
}
