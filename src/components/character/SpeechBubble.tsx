import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { DIALOGUE } from '../../data/dialogue';
import { useSystem } from '../../lib/system';
import type { Rig } from './rig-data';

/** Where the bubble's pointer may aim, per pose, in % of the pose image (beside the head, never on the face). */
const ANCHORS: Record<string, { x: number; y: number; side: 'left' | 'right' }[]> = {
  stand: [{ x: 88, y: 9, side: 'right' }, { x: 34, y: 7, side: 'left' }],
  sit: [{ x: 20, y: 12, side: 'left' }, { x: 62, y: 8, side: 'right' }],
  arms: [{ x: 10, y: 14, side: 'left' }, { x: 84, y: 14, side: 'right' }],
  call: [{ x: 6, y: 16, side: 'left' }, { x: 94, y: 16, side: 'right' }],
  resume: [{ x: 96, y: 12, side: 'right' }, { x: 40, y: 10, side: 'left' }, { x: 90, y: 40, side: 'right' }],
};
/** UI the bubble should not cover. */
const AVOID = '.navbtn, .home__id, .sec-head, .homebtn, .ctrl, .gallery__nav, .slide__info, .slide__visual, .msg, .record, .rack, .diag, .profile__intro, .profile__block, .timeline__items, .caller__actions, .resume__doc';

const lastLine: Record<string, string> = {};

function pickLine(screen: string) {
  const pool = DIALOGUE[screen as keyof typeof DIALOGUE];
  if (!pool?.length) return null;
  const options = pool.length > 1 ? pool.filter((l) => l !== lastLine[screen]) : pool;
  const line = options[(Math.random() * options.length) | 0];
  lastLine[screen] = line;
  return line;
}

type Placement = { left: number; top: number; side: 'left' | 'right'; tailY: number };

/**
 * Hover (mouse) or tap (touch) on Ivy's own pixels shows one line from the current page's pool.
 * Rendered in a portal above the rain/scanlines, never captures the pointer.
 */
export function useSpeech(frame: RefObject<HTMLDivElement | null>, rig: Rig, pose: string) {
  const { screen, reduced } = useSystem();
  const [line, setLine] = useState<string | null>(null);
  const [place, setPlace] = useState<Placement | null>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const over = useRef(false);

  // alpha map of the pose, for pixel-accurate hover
  const alpha = useRef<{ data: Uint8ClampedArray; w: number; h: number } | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      alpha.current = { data: ctx.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
    };
    img.src = `${import.meta.env.BASE_URL}ivy/${pose}.webp`;
  }, [pose]);

  // one shared hover state for "her + the bubble + the gap between them", with a grace delay on leaving
  useEffect(() => {
    let hideTimer = 0;
    const alphaAt = (a: NonNullable<typeof alpha.current>, px: number, py: number) =>
      px >= 0 && py >= 0 && px < a.w && py < a.h ? a.data[(py * a.w + px) * 4 + 3] : 0;
    const onHer = (x: number, y: number) => {
      const el = frame.current;
      const a = alpha.current;
      if (!el || !a) return false;
      const r = el.getBoundingClientRect();
      if (x < r.left - 12 || x > r.right + 12 || y < r.top - 12 || y > r.bottom + 12) return false;
      // a button or panel on top of her takes precedence
      const top = document.elementFromPoint(x, y);
      if (top && top.closest('button, a, input, textarea, .navbtn, .slide, .msg')) return false;
      // silhouette with a tolerance margin, so gaps between hair strands don't count as "leaving"
      const px = Math.floor(((x - r.left) / r.width) * a.w);
      const py = Math.floor(((y - r.top) / r.height) * a.h);
      const t = Math.max(4, Math.round(a.w * 0.025));
      for (let dy = -t; dy <= t; dy += t) for (let dx = -t; dx <= t; dx += t) if (alphaAt(a, px + dx, py + dy) > 60) return true;
      return false;
    };
    const onBubble = (x: number, y: number) => {
      const b = bubble.current?.getBoundingClientRect();
      const el = frame.current?.getBoundingClientRect();
      if (!b || !el) return false;
      const pad = 16;
      if (x > b.left - pad && x < b.right + pad && y > b.top - pad && y < b.bottom + pad) return true;
      // corridor between the bubble and her (so moving toward the bubble never dismisses it)
      const cx0 = Math.min(b.left, el.left + el.width * 0.3);
      const cx1 = Math.max(b.right, el.left + el.width * 0.7);
      const cy0 = Math.min(b.top, el.top) - pad;
      const cy1 = Math.max(b.bottom, el.top + el.height * 0.35) + pad;
      return x > cx0 && x < cx1 && y > cy0 && y < cy1;
    };
    const enter = () => {
      clearTimeout(hideTimer);
      hideTimer = 0;
      if (!over.current) {
        over.current = true;
        setLine((cur) => cur ?? pickLine(screen));
      }
    };
    const leave = (delay: number) => {
      if (!over.current || hideTimer) return;
      hideTimer = window.setTimeout(() => {
        hideTimer = 0;
        over.current = false;
        setLine(null);
      }, delay);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const inside = onHer(e.clientX, e.clientY) || (over.current && onBubble(e.clientX, e.clientY));
      if (inside) enter();
      else leave(850);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      if (onHer(e.clientX, e.clientY)) {
        if (over.current) {
          clearTimeout(hideTimer);
          hideTimer = 0;
          over.current = false;
          setLine(null);
        } else enter();
      } else if (over.current) {
        clearTimeout(hideTimer);
        hideTimer = 0;
        over.current = false;
        setLine(null);
      }
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) leave(850);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseout', onOut);
    return () => {
      clearTimeout(hideTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseout', onOut);
    };
  }, [frame, screen]);

  // place it: try spots beside the head, keep it on screen, off her face, off important UI
  useEffect(() => {
    if (!line) return;
    const place = () => {
      const el = frame.current;
      const b = bubble.current;
      if (!el || !b) return;
      const r = el.getBoundingClientRect();
      const bw = b.offsetWidth;
      const bh = b.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const e = rig.eye;
      const face = {
        left: r.left + (e.left / 100) * r.width - r.width * 0.12,
        right: r.left + ((e.left + e.width) / 100) * r.width + r.width * 0.12,
        top: r.top + (e.top / 100) * r.height - r.height * 0.06,
        bottom: r.top + ((e.top + e.height) / 100) * r.height + r.height * 0.08,
      };
      const avoid = Array.from(document.querySelectorAll<HTMLElement>(AVOID))
        .filter((n) => !n.closest('.ivy'))
        .map((n) => n.getBoundingClientRect())
        .filter((q) => q.width && q.height);
      const overlap = (a: { left: number; top: number; right: number; bottom: number }, q: { left: number; top: number; right: number; bottom: number }) =>
        Math.max(0, Math.min(a.right, q.right) - Math.max(a.left, q.left)) * Math.max(0, Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top));
      let best: (Placement & { score: number }) | null = null;
      for (const an of ANCHORS[pose] ?? []) {
        const ax = r.left + (an.x / 100) * r.width;
        const ay = r.top + (an.y / 100) * r.height;
        for (const dy of [-0.85, -0.5, -0.15]) {
          const left = an.side === 'right' ? ax + 14 : ax - 14 - bw;
          const top = ay + dy * bh;
          const box = { left, top, right: left + bw, bottom: top + bh };
          const off = Math.max(0, 8 - box.left) + Math.max(0, box.right - (vw - 8)) + Math.max(0, 8 - box.top) + Math.max(0, box.bottom - (vh - 8));
          const score = off * 400 + overlap(box, face) * 60 + avoid.reduce((s, q) => s + overlap(box, q), 0) * 4 + Math.abs(dy + 0.5) * 10;
          if (!best || score < best.score) best = { left, top, side: an.side, tailY: Math.min(bh - 10, Math.max(10, ay - top)), score };
        }
      }
      if (best) {
        // final clamp into the viewport
        best.left = Math.min(Math.max(8, best.left), vw - bw - 8);
        best.top = Math.min(Math.max(8, best.top), vh - bh - 8);
        setPlace(best);
      }
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive: true });
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place);
    };
  }, [line, frame, rig, pose]);

  // leaving the page hides it
  useEffect(() => () => setLine(null), [screen]);

  const node = (
    <AnimatePresence>
      {line && (
        <motion.div
          key={line}
          ref={bubble}
          className={`speech speech--${place?.side ?? 'right'}`}
          role="status"
          style={{ left: place?.left ?? -9999, top: place?.top ?? -9999, ['--tail-y' as string]: `${place?.tailY ?? 20}px` }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 6 }}
          animate={{ opacity: place ? 1 : 0, scale: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="speech__body">{line}</span>
          <span className="speech__tail" aria-hidden="true" />
        </motion.div>
      )}
    </AnimatePresence>
  );
  return createPortal(node, document.body);
}
