import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { NextScreen } from '../components/ui/NextScreen';
import { CyberButton } from '../components/ui/CyberButton';
import { CharacterArt } from '../components/character/CharacterArt';
import { ProjectPreview } from '../components/previews/Previews';
import { projects, type Project } from '../data/projects';
import { useSystem } from '../lib/system';

const ProjectDossier = lazy(() => import('./ProjectDossier'));
const ease = [0.16, 1, 0.3, 1] as const;

function Panel({ p, active, onOpen }: { p: Project; active: boolean; onOpen: () => void }) {
  return (
    <article className={`slide acc-${p.accent} ${active ? 'is-active' : ''}`} aria-roledescription="slide" aria-label={p.name}>
      <button className="slide__visual" onClick={onOpen} aria-label={`Open ${p.name} details`} tabIndex={active ? 0 : -1}>
        <ProjectPreview project={p} playing={active} />
        <span className="slide__scan" aria-hidden="true" />
      </button>
      <div className="slide__info">
        <p className="slide__meta t-label">
          {p.role}
          {p.year && <> · {p.year}</>}
        </p>
        <h2 className="slide__name t-display">{p.name}</h2>
        <p className="slide__summary">{p.description}</p>
        <ul className="mission__tech">
          {p.tech.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div className="slide__actions">
          <CyberButton size="sm" onClick={onOpen}>
            Details
          </CyberButton>
          {p.github && (
            <CyberButton size="sm" variant="alt" href={p.github} external>
              GitHub
            </CyberButton>
          )}
          {p.demo && (
            <CyberButton size="sm" variant="red" href={p.demo} external>
              Live demo
            </CyberButton>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  const { sfx } = useSystem();
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const slides = () => Array.from(track.current?.querySelectorAll<HTMLElement>('.slide') ?? []);

  const goTo = useCallback((i: number) => {
    const el = track.current;
    const s = slides()[i];
    if (!el || !s) return;
    el.scrollTo({ left: s.offsetLeft - el.offsetLeft - (el.clientWidth - s.clientWidth) / 2, behavior: 'smooth' });
  }, []);

  // keep the active project tab visible in the (scrollable) tab row
  useEffect(() => {
    const row = document.querySelector<HTMLElement>('.gallery__dots');
    const on = row?.querySelector<HTMLElement>('.gallery__dot.is-on');
    if (!row || !on) return;
    const l = on.offsetLeft - row.offsetLeft;
    if (l < row.scrollLeft || l + on.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: l - 12, behavior: 'smooth' });
  }, [active]);

  // which slide is centred
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { root: el, threshold: 0.6 },
    );
    slides().forEach((s, i) => {
      s.dataset.i = String(i);
      io.observe(s);
    });
    return () => io.disconnect();
  }, []);

  // vertical wheel → horizontal movement while the gallery can still move that way
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let lock = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // trackpad sideways: native
      const atStart = el.scrollLeft <= 2;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      if ((e.deltaY < 0 && atStart) || (e.deltaY > 0 && atEnd)) return; // let the page scroll on
      e.preventDefault();
      const now = performance.now();
      if (now - lock < 450) return;
      lock = now;
      const cur = Number(slides().findIndex((s) => s.classList.contains('is-active')));
      goTo(Math.max(0, Math.min(projects.length - 1, cur + (e.deltaY > 0 ? 1 : -1))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [goTo]);

  const step = (d: number) => {
    sfx('click');
    goTo(Math.max(0, Math.min(projects.length - 1, active + d)));
  };

  return (
    <section className="screen projects" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="projects__head">
          <div>
            <SectionHeader id="projects-title" num="03" accent="red" title="Projects" />
            <div className="gallery__nav">
              <button className="gallery__arrow" onClick={() => step(-1)} disabled={active === 0} aria-label="Previous project">
                ◀
              </button>
              <div className="gallery__dots" role="tablist" aria-label="Projects">
                {projects.map((p, i) => (
                  <button key={p.id} role="tab" aria-selected={i === active} className={`gallery__dot acc-${p.accent} ${i === active ? 'is-on' : ''}`} onClick={() => goTo(i)}>
                    {p.name}
                  </button>
                ))}
              </div>
              <button className="gallery__arrow" onClick={() => step(1)} disabled={active === projects.length - 1} aria-label="Next project">
                ▶
              </button>
            </div>
          </div>
          <motion.div className="projects__ivy" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.7, ease }}>
            <CharacterArt pose="sit" decorative />
          </motion.div>
        </div>
      </div>

      <div
        className="gallery"
        ref={track}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || (e.target as HTMLElement).closest('a,button')) return;
          drag.current = { x: e.clientX, left: track.current!.scrollLeft, moved: false };
          track.current!.classList.add('is-dragging');
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) d.moved = true;
          track.current!.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          drag.current = null;
          track.current?.classList.remove('is-dragging');
        }}
        onPointerLeave={() => {
          drag.current = null;
          track.current?.classList.remove('is-dragging');
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="Projects"
      >
        {projects.map((p, i) => (
          <Panel key={p.id} p={p} active={i === active} onOpen={() => setOpen(i)} />
        ))}
      </div>

      <div className="wrap">
        <NextScreen from="projects" />
      </div>

      <Suspense fallback={null}>
        <AnimatePresence>{open !== null && <ProjectDossier key={projects[open].id} project={projects[open]} onClose={() => setOpen(null)} />}</AnimatePresence>
      </Suspense>
    </section>
  );
}
