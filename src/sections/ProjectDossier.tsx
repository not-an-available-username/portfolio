import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { CyberButton } from '../components/ui/CyberButton';
import { Lightbox, MediaView, RobotPreview, useAvailableMedia } from '../components/previews/Previews';
import type { Project } from '../data/projects';
import { useSystem } from '../lib/system';

/** Full-screen project detail. Lazy-loaded. Esc / backdrop closes; focus is trapped. */
export default function ProjectDossier({ project: p, onClose }: { project: Project; onClose: () => void }) {
  const { sfx } = useSystem();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const media = useAvailableMedia(p);
  const [shown, setShown] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    sfx('glitch');
    closeRef.current?.focus();
    document.body.classList.add('is-locked');
    document.body.setAttribute('data-modal-open', '');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.lightbox')) onClose();
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
      document.body.removeAttribute('data-modal-open');
      prev?.focus();
    };
  }, [onClose, sfx]);

  return createPortal(
    <motion.div className="dossier" role="dialog" aria-modal="true" aria-labelledby="dossier-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }} onClick={onClose}>
      <motion.div
        ref={ref}
        className={`dossier__panel acc-${p.accent}`}
        onClick={(e) => e.stopPropagation()}
        initial={{ clipPath: 'polygon(0 48%, 100% 48%, 100% 52%, 0 52%)', x: 0, filter: 'hue-rotate(90deg) saturate(3)' }}
        animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', x: [0, -10, 8, 0], filter: 'hue-rotate(0deg) saturate(1)' }}
        exit={{ clipPath: 'polygon(0 48%, 100% 48%, 100% 52%, 0 52%)' }}
        transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
      >
        <button ref={closeRef} className="dossier__close t-label" onClick={onClose} aria-label="Close details">
          Close <kbd>Esc</kbd>
        </button>
        <div className="dossier__media">
          {media.length ? (
            <button className="dossier__visual" onClick={() => setZoom(shown)} aria-label={`Enlarge: ${media[Math.min(shown, media.length - 1)].alt}`} disabled={media[Math.min(shown, media.length - 1)].type === 'video'}>
              <MediaView m={media[Math.min(shown, media.length - 1)]} />
            </button>
          ) : (
            p.animation === 'robot' ? (
              <div className="dossier__visual">
                <RobotPreview />
              </div>
            ) : (
              <div className="dossier__visual dossier__visual--empty t-display">{p.name}</div>
            )
          )}
          {media.length > 1 && (
            <div className="dossier__thumbs" role="tablist" aria-label="Project images">
              {media.map((m, i) => (
                <button key={m.src} role="tab" aria-selected={i === shown} className={`dossier__thumb ${i === shown ? 'is-on' : ''}`} onClick={() => setShown(i)} aria-label={m.alt}>
                  {m.type === 'video' ? <span className="t-mono">▶</span> : <img src={m.src} alt="" draggable={false} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="dossier__text">
          <p className="dossier__meta t-label">
            {p.role}
            {p.year && <> · {p.year}</>}
          </p>
          <h2 id="dossier-title" className="dossier__title t-display">
            {p.name}
          </h2>
          <p className="dossier__desc">{p.description}</p>
          {p.highlights.length > 0 && (
            <ul className="dossier__list">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
          <ul className="mission__tech">
            {p.tech.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {(p.github || p.demo) && (
            <div className="dossier__actions">
              {p.github && (
                <CyberButton href={p.github} external>
                  GitHub
                </CyberButton>
              )}
              {p.demo && (
                <CyberButton href={p.demo} external variant="red">
                  Live demo
                </CyberButton>
              )}
            </div>
          )}
        </div>
      </motion.div>
      {zoom !== null && media[zoom] && <Lightbox items={media.filter((m) => m.type === 'image')} index={Math.max(0, media.filter((m) => m.type === 'image').indexOf(media[zoom]))} onClose={() => setZoom(null)} onIndex={(i) => setZoom(media.indexOf(media.filter((m) => m.type === 'image')[i]))} />}
    </motion.div>,
    document.body,
  );
}
