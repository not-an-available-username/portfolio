import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { CyberButton } from '../components/ui/CyberButton';
import { NextScreen } from '../components/ui/NextScreen';
import { CharacterArt } from '../components/character/CharacterArt';
import { contact, profile } from '../data/profile';
import { useSystem } from '../lib/system';

const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() || '';
type Phase = 'idle' | 'sending' | 'sent' | 'mailto' | 'error';
const ease = [0.16, 1, 0.3, 1] as const;

/** Live voice-line visual beside the portrait; louder while sending. */
function Wave({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { reduced } = useSystem();
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    let raf = 0;
    let t = 0;
    const draw = () => {
      const w = (c.width = c.clientWidth * 1.5);
      const h = (c.height = c.clientHeight * 1.5);
      ctx.clearRect(0, 0, w, h);
      const bars = 38;
      for (let i = 0; i < bars; i++) {
        const k = i / bars;
        const env = Math.sin(k * Math.PI);
        const v = (0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + t * (active ? 9 : 3)) * Math.sin(i * 0.23 + t * 2))) * env * (active ? 1 : 0.45);
        const bh = Math.max(3, v * h * 0.9);
        ctx.fillStyle = i % 9 === 4 ? '#ff2a6d' : '#00f0ff';
        ctx.fillRect(k * w + 2, (h - bh) / 2, w / bars - 4, bh);
      }
      t += 0.016;
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [active, reduced]);
  return <canvas ref={ref} className="wave" aria-hidden="true" />;
}

const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M3 5h18v14H3z M3 6l9 7 9-7" stroke="currentColor" strokeWidth="2.2" fill="none" />
  </svg>
);
const GitIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path fill="currentColor" d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />
  </svg>
);

export function Contact() {
  const { sfx } = useSystem();
  const [phase, setPhase] = useState<Phase>('idle');
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const canSend = Boolean(ENDPOINT || contact.email);
  const links = contact.channels.filter((c) => c.href);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSend || phase === 'sending') return;
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || form.message.trim().length < 5) {
      setErr('Please add your name, a valid email and a message.');
      sfx('error');
      return;
    }
    setErr('');
    setPhase('sending');
    sfx('scan');
    if (ENDPOINT) {
      try {
        const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(form) });
        if (!res.ok) throw new Error(String(res.status));
        setPhase('sent');
        sfx('confirm');
        setForm({ name: '', email: '', message: '' });
      } catch {
        setPhase('error');
        sfx('error');
      }
    } else {
      const subject = encodeURIComponent(`Hello from ${form.name}`);
      const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
      setPhase('mailto');
      sfx('confirm');
    }
  };

  return (
    <section className="screen contact" aria-labelledby="contact-title">
      <div className="wrap">
        <SectionHeader id="contact-title" num="06" accent="cyan" title="Contact" />

        <div className="contact__grid">
          {/* ---------- caller card ---------- */}
          <motion.div className="caller" initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.7, ease }}>
            <div className="caller__portrait">
              <CharacterArt pose="call" className="ivy--crop" decorative />
              <span className="caller__scan" aria-hidden="true" />
            </div>
            <div className="caller__id">
              <p className="caller__name t-display">{profile.alias}</p>
              <p className="caller__role t-label">{profile.name}</p>
            </div>
            <Wave active={phase === 'sending'} />
            <div className="caller__actions">
              {contact.email && (
                <CyberButton size="lg" href={`mailto:${contact.email}`} icon={<MailIcon />}>
                  Email me
                </CyberButton>
              )}
              {links.map((c) => (
                <CyberButton key={c.id} size="lg" variant="alt" href={c.href} external icon={c.id === 'github' ? <GitIcon /> : undefined}>
                  {c.label}
                </CyberButton>
              ))}
            </div>
          </motion.div>

          {/* ---------- message ---------- */}
          <motion.div className="msg" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.7, ease }}>
            <AnimatePresence mode="wait">
              {phase === 'sent' || phase === 'mailto' ? (
                <motion.div key="done" className="msg__done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} role="status">
                  <span className="msg__check" aria-hidden="true">
                    ✓
                  </span>
                  <p className="t-display">{phase === 'sent' ? 'Message sent' : 'Draft ready'}</p>
                  <p>{phase === 'sent' ? "Thanks — I'll reply to your email." : 'Your email app opened with the message filled in. Press send there.'}</p>
                  <CyberButton size="sm" variant="alt" onClick={() => setPhase('idle')}>
                    Write another
                  </CyberButton>
                </motion.div>
              ) : (
                <motion.form key="form" className="msg__form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h2 className="msg__title t-display">Send a message</h2>
                  <label className="field">
                    <span className="field__label t-label">Name</span>
                    <input name="name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </label>
                  <label className="field">
                    <span className="field__label t-label">Your email</span>
                    <input name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  </label>
                  <label className="field">
                    <span className="field__label t-label">Message</span>
                    <textarea name="message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
                  </label>
                  <div className="msg__status" aria-live="polite">
                    {err && <p className="c-red">{err}</p>}
                    {phase === 'error' && <p className="c-red">Couldn't send — please try again or email me directly.</p>}
                  </div>
                  <CyberButton type="submit" size="lg" disabled={!canSend || phase === 'sending'}>
                    {phase === 'sending' ? 'Sending…' : 'Send'}
                  </CyberButton>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <NextScreen from="contact" to="home" />
      </div>
    </section>
  );
}
