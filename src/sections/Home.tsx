import { useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { CharacterArt } from '../components/character/CharacterArt';
import { profile } from '../data/profile';
import { useSystem, type ScreenId } from '../lib/system';

const ease = [0.16, 1, 0.3, 1] as const;

const NAV: { id: ScreenId; label: string; pos: string; tone?: 'paper'; delay: number }[] = [
  { id: 'profile', label: 'Profile', pos: 'ul', delay: 1.05 },
  { id: 'projects', label: 'Projects', pos: 'ur', delay: 1.1 },
  { id: 'skills', label: 'Skills', pos: 'ml', delay: 1.15 },
  { id: 'experience', label: 'Experience', pos: 'mr', delay: 1.2 },
  { id: 'resume', label: 'Resume', pos: 'll', delay: 1.25 },
  { id: 'contact', label: 'Contact', pos: 'lr', delay: 1.3 },
]

export function Home({ ready }: { ready: boolean }) {
  const { go, sfx, reduced } = useSystem();
  const [hover, setHover] = useState<ScreenId | null>(null);
  const show = ready ? 'in' : 'out';

  return (
    <section className={`home ${hover ? 'is-hovering' : ''}`} aria-labelledby="home-name">
      <motion.div className="home__slab home__slab--y" aria-hidden="true" initial={{ x: '-110%' }} animate={ready ? { x: 0 } : {}} transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1] }} />
      <motion.div className="home__slab home__slab--r" aria-hidden="true" initial={{ x: '110%' }} animate={ready ? { x: 0 } : {}} transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1], delay: 0.1 }} />
      <div className="home__stage">
        {/* ---------- character ---------- */}
        <div className={`home__char ${hover ? 'is-react' : ''}`} style={{ ['--react' as string]: hover ? 1 : 0 } as CSSProperties}>
          <div className="home__halo" aria-hidden="true" />
          {hover && !reduced && <span key={hover} className="home__react" aria-hidden="true" />}
          <motion.div
            className="home__figure"
            initial={reduced ? false : { clipPath: 'inset(0 0 100% 0)', opacity: 0.3 }}
            animate={ready ? { clipPath: 'inset(0 0 0% 0)', opacity: [0.3, 1, 0.6, 1] } : {}}
            transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.3 }}
          >
            <CharacterArt pose="stand" />
            <div className="home__holo" aria-hidden="true" />
          </motion.div>
          {!reduced && ready && (
            <motion.div className="home__scanline" aria-hidden="true" initial={{ top: '0%' }} animate={{ top: '100%', opacity: [1, 1, 0] }} transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.3 }} />
          )}
        </div>

        {/* ---------- navigation around the character ---------- */}
        <nav aria-label="Sections" className="home__nav">
          {NAV.map((n, i) => (
            <motion.button
              key={n.id}
              className={`navbtn navbtn--${n.pos} ${n.pos.endsWith('l') ? 'navbtn--left' : 'navbtn--right'} ${n.tone ? `navbtn--${n.tone}` : ''} ${hover === n.id ? 'is-hot' : ''}`}
              onClick={() => {
                sfx('click');
                go(n.id);
              }}
              onMouseEnter={() => {
                setHover(n.id);
                sfx('hover');
              }}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(n.id)}
              onBlur={() => setHover(null)}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={ready ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: n.delay, duration: 0.45, ease }}
            >
              <span className="navbtn__wire" aria-hidden="true" />
              <span className="navbtn__body">
                <span className="navbtn__idx">0{i + 1}</span>
                <span className="navbtn__label" data-text={n.label}>
                  {n.label}
                </span>
              </span>
            </motion.button>
          ))}
        </nav>
      </div>

      {/* ---------- identity ---------- */}
      <div className="home__id">
        <motion.p
          className="home__alias t-display glitch-host"
          aria-hidden="true"
          initial={{ opacity: 0, scaleY: 0.1 }}
          animate={show === 'in' ? { opacity: 1, scaleY: 1 } : {}}
          transition={{ delay: 0.6, duration: 0.4, ease }}
        >
          <span className="glitch" data-text={profile.alias}>
            {profile.alias}
          </span>
        </motion.p>
        <h1 className="home__name t-display" id="home-name" tabIndex={-1} aria-label={`${profile.name}, also known as ${profile.alias}`}>
          <motion.span initial={{ opacity: 0, x: -30, clipPath: 'inset(0 100% 0 0)' }} animate={show === 'in' ? { opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)' } : {}} transition={{ delay: 0.8, duration: 0.6, ease }}>
            {profile.name}
          </motion.span>
        </h1>
        <motion.p className="home__role t-label" initial={{ opacity: 0 }} animate={show === 'in' ? { opacity: 1 } : {}} transition={{ delay: 1 }}>
          {profile.role} <span>·</span> {profile.location}
        </motion.p>
      </div>
    </section>
  );
}
