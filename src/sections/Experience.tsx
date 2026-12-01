import { motion } from 'motion/react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { NextScreen } from '../components/ui/NextScreen';
import { CharacterArt } from '../components/character/CharacterArt';
import { highlights, timeline } from '../data/achievements';

const ease = [0.16, 1, 0.3, 1] as const;

export function Experience() {
  return (
    <section className="screen experience" aria-labelledby="exp-title">
      <div className="wrap exp__layout">
        <div className="exp__main">
          <SectionHeader id="exp-title" num="04" accent="yellow" title="Experience" />

          <ul className="records">
            {highlights.map((h, i) => (
              <motion.li key={h.label} className="record" initial={{ opacity: 0, y: 30, rotateX: 50 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.6, ease }}>
                <p className="record__value t-display">
                  {h.value}
                  <span>{h.unit}</span>
                </p>
                <p className="record__label">{h.label}</p>
                <p className="record__note t-label">{h.note}</p>
              </motion.li>
            ))}
          </ul>

          <ol className="timeline">
            {timeline.map((y) => (
              <li key={y.year} className="timeline__year">
                <h2 className="timeline__label t-display">{y.year}</h2>
                <ul className="timeline__items">
                  {y.items.map((it, i) => (
                    <motion.li
                      key={it.title + it.detail}
                      className={`entry entry--${it.kind}`}
                      initial={{ opacity: 0, x: 30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: '-8%' }}
                      transition={{ delay: i * 0.05, duration: 0.45, ease }}
                    >
                      <span className="entry__mark" aria-hidden="true" />
                      <div>
                        <p className="entry__title">{it.title}</p>
                        <p className="entry__detail">{it.detail}</p>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <NextScreen from="experience" />
        </div>

        {/* stays put on the right while the timeline scrolls */}
        <aside className="exp__side" aria-hidden="true">
          <motion.div className="exp__ivy" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15, duration: 0.8, ease }}>
            <CharacterArt pose="arms" decorative />
          </motion.div>
        </aside>
      </div>
    </section>
  );
}
