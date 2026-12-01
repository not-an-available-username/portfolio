import { motion } from 'motion/react';
import { CharacterArt } from '../components/character/CharacterArt';
import { SectionHeader } from '../components/ui/SectionHeader';
import { NextScreen } from '../components/ui/NextScreen';
import { profile } from '../data/profile';

const ease = [0.16, 1, 0.3, 1] as const;
const up = (d: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.6, ease } });

export function Profile() {
  return (
    <section className="screen profile" aria-labelledby="profile-title">
      {/* portrait side */}
      <div className="profile__portrait" aria-hidden="true">
        <div className="profile__slab" />
        <motion.div className="profile__figure" initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease, delay: 0.1 }}>
          <CharacterArt pose="call" decorative />
        </motion.div>
        <span className="profile__alias t-display">{profile.alias}</span>
      </div>

      {/* dossier side */}
      <div className="profile__dossier">
        <SectionHeader id="profile-title" num="01" title="Profile" accent="pink" />

        <motion.div className="profile__intro" {...up(0.25)}>
          <h2 className="profile__name t-display">{profile.name}</h2>
          <p className="profile__role t-label">
            {profile.role} · {profile.location}
          </p>
          <p className="profile__bio">{profile.bio}</p>
        </motion.div>

        <motion.div className="profile__block" {...up(0.35)}>
          <h3 className="profile__h t-label">Background</h3>
          <p>{profile.background}</p>
        </motion.div>

        <motion.div className="profile__block" {...up(0.45)}>
          <h3 className="profile__h t-label">Education</h3>
          <ol className="edu">
            {profile.education.map((e) => (
              <li key={e.school} className="edu__item">
                <div className="edu__head">
                  <p className="edu__school">{e.school}</p>
                  <span className="edu__period t-mono">{e.period}</span>
                </div>
                <p className="edu__detail">
                  {e.detail} — {e.place}
                </p>
                <ul className="edu__notes">
                  {e.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </motion.div>

        <div className="profile__split">
          <motion.div className="profile__block" {...up(0.55)}>
            <h3 className="profile__h t-label">Current interests</h3>
            <ul className="tags">
              {profile.interests.map((t) => (
                <li key={t} className="tag">
                  {t}
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div className="profile__block" {...up(0.62)}>
            <h3 className="profile__h t-label">Languages</h3>
            <ul className="langs">
              {profile.languages.map((l) => (
                <li key={l.name}>
                  <strong>{l.name}</strong> <span>{l.level}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <NextScreen from="profile" />
      </div>
    </section>
  );
}
