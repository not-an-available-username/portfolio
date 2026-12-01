import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { NextScreen } from '../components/ui/NextScreen';
import { CharacterArt } from '../components/character/CharacterArt';
import { allSkills, skillGroups, type SkillGroup } from '../data/skills';
import { useSystem } from '../lib/system';

const ease = [0.16, 1, 0.3, 1] as const;
const byId = new Map(allSkills.map((s) => [s.id, s]));

type Line = { d: string; color: string };

export function Skills() {
  const { sfx } = useSystem();
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const chips = useRef(new Map<string, HTMLButtonElement>());

  const active = hover ?? pinned;
  const skill = active ? byId.get(active) : undefined;
  const linked = new Set(skill?.links ?? []);

  const draw = useCallback(() => {
    const root = box.current;
    if (!root) return;
    const rb = root.getBoundingClientRect();
    const c = (el: Element) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2 - rb.left, r.top + r.height / 2 - rb.top];
    };
    const out: Line[] = [];
    if (skill) {
      const fromEl = chips.current.get(skill.id);
      if (fromEl) {
        const [fx, fy] = c(fromEl);
        for (const id of skill.links) {
          const el = chips.current.get(id);
          const t = byId.get(id);
          if (!el || !t) continue;
          const [tx, ty] = c(el);
          const mx = (fx + tx) / 2;
          out.push({ d: `M${fx} ${fy} C${mx} ${fy}, ${mx} ${ty}, ${tx} ${ty}`, color: `var(--${t.group.color})` });
        }
        // and one to the core
        if (core.current) {
          const [cx, cy] = c(core.current);
          out.push({ d: `M${fx} ${fy} L${cx} ${cy}`, color: 'rgba(255,255,255,.25)' });
        }
      }
    }
    setLines(out);
  }, [skill]);

  useLayoutEffect(draw, [draw]);
  useEffect(() => {
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [draw]);

  const rack = (g: SkillGroup, i: number) => (
    <motion.div key={g.id} className={`rack acc-${g.color}`} initial={{ opacity: 0, x: i % 2 ? 40 : -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.6, ease }}>
      <h2 className="rack__title t-label">{g.title}</h2>
      <div className="rack__mods">
        {g.skills.map((s) => {
          const state = active === s.id ? 'is-active' : linked.has(s.id) ? 'is-linked' : active ? 'is-faded' : '';
          return (
            <button
              key={s.id}
              ref={(el) => {
                if (el) chips.current.set(s.id, el);
                else chips.current.delete(s.id);
              }}
              className={`mod ${state} ${pinned === s.id ? 'is-pinned' : ''}`}
              onMouseEnter={() => setHover(s.id)}
              onFocus={() => setHover(s.id)}
              onBlur={() => setHover(null)}
              onClick={() => {
                sfx('click');
                setPinned((p) => (p === s.id ? null : s.id));
              }}
              aria-pressed={pinned === s.id}
            >
              <span className="mod__pins" aria-hidden="true">
                <i /><i /><i />
              </span>
              <span className="mod__name">{s.name}</span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );

  return (
    <section className="screen skills" aria-labelledby="skills-title">
      <div className="wrap">
        <SectionHeader id="skills-title" num="02" accent="cyan" title="Skills" />

        <div className="cyber" ref={box} onMouseLeave={() => setHover(null)}>
          <svg className="cyber__lines" aria-hidden="true">
            {lines.map((l, i) => (
              <motion.path key={`${active}-${i}`} d={l.d} stroke={l.color} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, ease }} />
            ))}
          </svg>

          <div className="cyber__col">
            {rack(skillGroups[0], 0)}
            {rack(skillGroups[2], 2)}
          </div>

          <div className="cyber__center">
            <div className={`core acc-${skill?.group.color ?? 'cyan'}`} ref={core}>
              <CharacterArt pose="stand" decorative />
            </div>
            <div className={`diag holo acc-${skill?.group.color ?? 'cyan'}`} aria-live="polite">
              <AnimatePresence mode="wait">
                {skill ? (
                  <motion.div key={skill.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                    <p className="diag__group t-label">{skill.group.title}</p>
                    <h3 className="diag__name t-display">{skill.name}</h3>
                    <p className="diag__note">{skill.note}</p>
                  </motion.div>
                ) : (
                  <motion.div key="idle" className="diag__idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {skillGroups.map((g) => (
                      <span key={g.id} className={`acc-${g.color}`}>
                        <i /> {g.title}
                      </span>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="cyber__col">
            {rack(skillGroups[1], 1)}
            {rack(skillGroups[3], 3)}
          </div>
        </div>

        <NextScreen from="skills" />
      </div>
    </section>
  );
}
