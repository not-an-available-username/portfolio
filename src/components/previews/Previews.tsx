import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Media, Project } from '../../data/projects';

/** Media that actually exists: optional files are probed and dropped until they are added to /public. */
export function useAvailableMedia(project: Project) {
  const [ok, setOk] = useState<Media[]>(() => project.media.filter((m) => !m.optional));
  useEffect(() => {
    let alive = true;
    const optional = project.media.filter((m) => m.optional);
    if (!optional.length) return;
    Promise.all(
      optional.map(
        (m) =>
          new Promise<Media | null>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img.naturalWidth ? m : null);
            img.onerror = () => resolve(null);
            img.src = m.src;
          }),
      ),
    ).then((found) => {
      if (!alive) return;
      const have = new Set(found.filter(Boolean).map((m) => m!.src));
      setOk(project.media.filter((m) => !m.optional || have.has(m.src)));
    });
    return () => {
      alive = false;
    };
  }, [project]);
  return ok;
}

/** Real recording, played only while it is the active slide. */
function VideoMedia({ m, playing = true }: { m: Media; playing?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) void v.play().catch(() => undefined);
    else v.pause();
  }, [playing]);
  return <video ref={ref} className="pv pv--video" src={m.src} muted loop playsInline preload={playing ? 'auto' : 'metadata'} aria-label={m.alt} />;
}

export function MediaView({ m, playing, className = '' }: { m: Media; playing?: boolean; className?: string }) {
  if (m.type === 'video') return <VideoMedia m={m} playing={playing} />;
  return <img className={`pv pv--shot ${className}`} src={m.src} alt={m.alt} loading="lazy" decoding="async" draggable={false} />;
}

/** Neutral stand-in when no authentic screenshot exists yet (no invented interface). */
function Placeholder({ project }: { project: Project }) {
  return (
    <div className="pv pv--empty" role="img" aria-label={`${project.name}: screenshot not available yet`}>
      <span className="t-display">{project.name}</span>
    </div>
  );
}


/* ---------------- CTL2 Robot: animated illustration (no photos of the robot exist) ---------------- */
const ROUTE = 'M70 230 L70 110 L200 110 L200 200 L330 200 L330 80 L420 80';
const TARGETS = [
  [70, 110],
  [200, 200],
  [330, 80],
  [420, 80],
];

export function RobotPreview() {
  return (
    <svg className="pv pv--anim" viewBox="0 0 480 300" role="img" aria-label="Illustration (not a photo): a competition robot navigating an arena to its targets">
      <rect width="480" height="300" fill="#0b0c13" />
      <g stroke="rgba(255,255,255,.05)">
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={i * 40} y1="0" x2={i * 40} y2="300" />)}
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1="0" y1={i * 40} x2="480" y2={i * 40} />)}
      </g>
      <rect x="30" y="40" width="420" height="230" fill="none" stroke="rgba(255,0,60,.6)" strokeWidth="3" />
      <rect x="120" y="150" width="50" height="30" fill="#1c1e2b" />
      <rect x="250" y="110" width="40" height="60" fill="#1c1e2b" />
      <path d={ROUTE} fill="none" stroke="#ff003c" strokeWidth="2" strokeDasharray="6 6" opacity=".7" />
      {TARGETS.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="12" fill="none" stroke="#fcee09" strokeWidth="2" />
          <circle cx={x} cy={y} r="4" fill="#fcee09" />
        </g>
      ))}
      <g>
        <rect x="-16" y="-13" width="32" height="26" fill="#f5f5f5" stroke="#040406" strokeWidth="2" />
        <rect x="-20" y="-15" width="6" height="30" fill="#2a2d3c" />
        <rect x="14" y="-15" width="6" height="30" fill="#2a2d3c" />
        <rect x="6" y="-5" width="8" height="10" fill="#00f0ff" />
        <animateMotion path={ROUTE} dur="7s" repeatCount="indefinite" rotate="auto" />
      </g>
    </svg>
  );
}

/** Main visual for a project: its first real screenshot / recording. */
export function ProjectPreview({ project, playing }: { project: Project; playing?: boolean }) {
  const media = useAvailableMedia(project);
  if (media[0]) return <MediaView m={media[0]} playing={playing} />;
  if (project.animation === 'robot') return <RobotPreview />;
  return <Placeholder project={project} />;
}

/** Full-size viewer for project images (certificate, screenshots). Esc / arrows / click outside. */
export function Lightbox({ items, index, onClose, onIndex }: { items: Media[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') onIndex((index + 1) % items.length);
      else if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [index, items.length, onClose, onIndex]);
  const m = items[index];
  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={m.alt} onClick={(e) => (e.stopPropagation(), onClose())}>
      <figure className="lightbox__fig" onClick={(e) => e.stopPropagation()}>
        <MediaView m={m} />
        <figcaption className="t-label">{m.alt}</figcaption>
      </figure>
      {items.length > 1 && (
        <>
          <button className="lightbox__nav lightbox__nav--prev" onClick={(e) => (e.stopPropagation(), onIndex((index - 1 + items.length) % items.length))} aria-label="Previous image">
            ◀
          </button>
          <button className="lightbox__nav lightbox__nav--next" onClick={(e) => (e.stopPropagation(), onIndex((index + 1) % items.length))} aria-label="Next image">
            ▶
          </button>
        </>
      )}
      <button className="lightbox__close t-label" onClick={onClose}>
        Close <kbd>Esc</kbd>
      </button>
    </div>,
    document.body,
  );
}
