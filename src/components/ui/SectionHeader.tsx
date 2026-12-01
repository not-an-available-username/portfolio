import { motion } from 'motion/react';
import type { Accent } from '../../data/skills';

type Props = { num: string; title: string; accent?: Accent; id: string };

export function SectionHeader({ num, title, accent = 'yellow', id }: Props) {
  return (
    <motion.header
      className={`sec-head acc-${accent}`}
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
    >
      <span className="sec-head__num" aria-hidden="true">
        {num}
      </span>
      <h1 className="sec-head__title t-display glitch-host" id={id} tabIndex={-1}>
        <span className="glitch" data-text={title}>
          {title}
        </span>
      </h1>
    </motion.header>
  );
}
