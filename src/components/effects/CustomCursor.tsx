import { useEffect, useRef, useState } from 'react';
import { useSystem } from '../../lib/system';

const TRAIL = 7;
const INTERACTIVE = 'a, button, [role="button"], [data-cursor], label, select, summary';

/** Reticle cursor + trailing fragments. Only on fine pointers; never blocks clicks. */
export function CustomCursor() {
  const { sfx } = useSystem();
  const [enabled] = useState(() => window.matchMedia('(pointer: fine)').matches);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const trail = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');
    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    const pts = Array.from({ length: TRAIL }, () => ({ x, y }));
    let raf = 0;
    let lastHover: Element | null = null;

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = (e.target as Element)?.closest?.(INTERACTIVE) ?? null;
      if (t !== lastHover) {
        lastHover = t;
        const on = !!t;
        ring.current?.classList.toggle('is-hover', on);
        if (label.current) label.current.textContent = t?.getAttribute('data-cursor') ?? '';
        if (on) sfx('hover');
      }
      const txt = (e.target as Element)?.closest?.('input, textarea');
      ring.current?.classList.toggle('is-text', !!txt);
    };
    const onDown = () => ring.current?.classList.add('is-down');
    const onUp = () => ring.current?.classList.remove('is-down');
    const onLeave = () => ring.current?.classList.add('is-gone');
    const onEnter = () => ring.current?.classList.remove('is-gone');

    const loop = () => {
      rx += (x - rx) * 0.22;
      ry += (y - ry) * 0.22;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      let px = x;
      let py = y;
      pts.forEach((p, i) => {
        p.x += (px - p.x) * 0.38;
        p.y += (py - p.y) * 0.38;
        px = p.x;
        py = p.y;
        const el = trail.current[i];
        if (el) el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${1 - i / TRAIL})`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [enabled, sfx]);

  if (!enabled) return null;
  return (
    <div className="cursor" aria-hidden="true">
      {Array.from({ length: TRAIL }, (_, i) => (
        <span key={i} className="cursor__trail" ref={(el) => { trail.current[i] = el; }} style={{ opacity: 0.55 - i * 0.07 }} />
      ))}
      <div className="cursor__ring" ref={ring}>
        <i /><i /><i /><i />
        <span className="cursor__label" ref={label} />
      </div>
      <div className="cursor__dot" ref={dot} />
    </div>
  );
}
