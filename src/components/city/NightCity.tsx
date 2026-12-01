import { memo, useEffect, useMemo, useRef, type CSSProperties, type ReactElement } from 'react';

const VERT: CSSProperties = { writingMode: 'vertical-rl', textOrientation: 'upright' };

/* Deterministic RNG so the skyline is identical on every render/visit. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type B = { x: number; w: number; h: number; win: string; ant: boolean; top: number };
const W = 1920;
const H = 1080;

function skyline(seed: number, minH: number, maxH: number, minW: number, maxW: number, wins: string[]) {
  const r = rng(seed);
  const out: B[] = [];
  let x = -40;
  while (x < W + 40) {
    const w = minW + r() * (maxW - minW);
    out.push({
      x,
      w,
      h: minH + Math.pow(r(), 1.4) * (maxH - minH),
      win: wins[(r() * wins.length) | 0],
      ant: r() < 0.3,
      top: (r() * 3) | 0,
    });
    x += w + (r() < 0.3 ? r() * 18 : -4);
  }
  return out;
}

function Roof({ b, fill }: { b: B; fill: string }) {
  const y = H - b.h;
  if (b.top === 1)
    return <polygon points={`${b.x},${y} ${b.x + b.w * 0.5},${y - b.w * 0.25} ${b.x + b.w},${y}`} fill={fill} />;
  if (b.top === 2) return <rect x={b.x + b.w * 0.2} y={y - 18} width={b.w * 0.6} height={18} fill={fill} />;
  return null;
}

const Far = memo(function Far() {
  const bs = useMemo(() => skyline(7, 180, 520, 40, 110, ['url(#wPink)', 'url(#wDim)']), []);
  return (
    <svg className="city__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {bs.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={H - b.h} width={b.w} height={b.h} fill="#1a0b24" />
          <rect x={b.x} y={H - b.h} width={b.w} height={b.h} fill={b.win} opacity="0.55" />
          <Roof b={b} fill="#1a0b24" />
        </g>
      ))}
      <rect width={W} height={H} fill="url(#hazeFar)" />
    </svg>
  );
});

/* Distant arcology megatowers with light strips and spires. */
const Mega = memo(function Mega() {
  const towers = [
    { x: 300, w: 120, h: 900, c: '#ff2a6d' },
    { x: 760, w: 170, h: 1040, c: '#fcee09' },
    { x: 1120, w: 110, h: 820, c: '#00f0ff' },
    { x: 1460, w: 150, h: 960, c: '#ff2a6d' },
  ];
  return (
    <svg className="city__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {towers.map((t, i) => {
        const y = H - t.h;
        return (
          <g key={i} opacity="0.7">
            <polygon points={`${t.x},${H} ${t.x + t.w * 0.1},${y + 60} ${t.x + t.w * 0.5},${y} ${t.x + t.w * 0.9},${y + 60} ${t.x + t.w},${H}`} fill="#140a1e" />
            <line x1={t.x + t.w / 2} y1={y} x2={t.x + t.w / 2} y2={y - 90} stroke="#140a1e" strokeWidth="4" />
            <circle className="city__beacon" cx={t.x + t.w / 2} cy={y - 90} r="4" fill="#ff003c" style={{ animationDelay: `${i * 0.6}s` }} />
            {[0.3, 0.5, 0.7].map((k) => (
              <rect key={k} className="city__strip" x={t.x + t.w * k} y={y + 80} width="2" height={t.h - 80} fill={t.c} opacity="0.55" style={{ animationDelay: `${i + k * 3}s` }} />
            ))}
            {Array.from({ length: 6 }, (_, j) => (
              <rect key={j} x={t.x + t.w * 0.12} y={y + 140 + j * 120} width={t.w * 0.76} height="3" fill={t.c} opacity="0.35" />
            ))}
          </g>
        );
      })}
      <ellipse cx="845" cy="300" rx="190" ry="24" fill="none" stroke="#fcee09" strokeOpacity=".35" strokeWidth="3" />
      <ellipse cx="845" cy="300" rx="190" ry="24" fill="none" stroke="#fcee09" strokeWidth="3" strokeDasharray="40 1100" className="city__orbit" />
    </svg>
  );
});

/* Flying vehicles crossing at three depths. */
const CARS = Array.from({ length: 9 }, (_, i) => ({
  top: 12 + ((i * 37) % 46),
  dur: 9 + ((i * 7) % 12),
  delay: -((i * 3.3) % 14),
  rev: i % 2 === 1,
  size: [0.6, 0.85, 1.2][i % 3],
}));
function Traffic() {
  return (
    <div className="city__traffic">
      {CARS.map((c, i) => (
        <span
          key={i}
          className={`city__car ${c.rev ? 'is-rev' : ''}`}
          style={{ top: `${c.top}%`, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s`, ['--s' as string]: c.size } as CSSProperties}
        />
      ))}
    </div>
  );
}

const TRAFFIC = Array.from({ length: 16 }, (_, i) => {
  const rev = i % 2 === 1;
  return {
    rev,
    lane: rev ? 700 : 704,
    r: 1.4 + (i % 3) * 0.5,
    color: rev ? (i % 4 === 1 ? '#fff6c8' : '#fcee09') : '#ff2a3c',
    dur: 34 + ((i * 7) % 22),
    delay: -((i * 5.3) % 50),
  };
});

const SIGNS = ['電脳', 'ラーメン', 'NEON', '24H', 'バー', 'ホテル', 'CHROME'];

const Mid = memo(function Mid() {
  const bs = useMemo(() => skyline(23, 300, 820, 70, 170, ['url(#wYellow)', 'url(#wCyan)', 'url(#wDim)', 'url(#wYellow)']), []);
  const r = useMemo(() => rng(99), []);
  const signs = useMemo(
    () =>
      bs
        .filter((_, i) => i % 3 === 1)
        .map((b, i) => ({
          x: b.x + b.w * (0.15 + r() * 0.4),
          y: H - b.h + 40 + r() * 120,
          text: SIGNS[i % SIGNS.length],
          color: ['#ff2a6d', '#00f0ff', '#fcee09', '#ff003c'][i % 4],
          delay: (r() * 6).toFixed(2),
        })),
    [bs, r],
  );
  return (
    <svg className="city__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {bs.map((b, i) => {
        const y = H - b.h;
        return (
          <g key={i}>
            <rect x={b.x} y={y} width={b.w} height={b.h} fill="#0c0d16" />
            <rect x={b.x + 4} y={y + 8} width={b.w - 8} height={b.h} fill={b.win} opacity="0.9" />
            <rect x={b.x} y={y} width="2" height={b.h} fill="rgba(255,42,109,.25)" />
            <Roof b={b} fill="#0c0d16" />
            {i % 4 === 0 && b.top === 0 && (
              <g fill="#0c0d16">
                <rect x={b.x + b.w * 0.15} y={y - 26} width="22" height="26" />
                <ellipse cx={b.x + b.w * 0.15 + 11} cy={y - 26} rx="12" ry="4" />
                <line x1={b.x + b.w * 0.15 + 4} y1={y} x2={b.x + b.w * 0.15 + 4} y2={y - 26} stroke="#1c1e2b" />
              </g>
            )}
            {i % 4 === 2 && (
              <g fill="#151724">
                <rect x={b.x + b.w * 0.55} y={y - 12} width="18" height="12" />
                <rect x={b.x + b.w * 0.55 + 22} y={y - 9} width="14" height="9" />
              </g>
            )}
            {i % 5 === 3 && <rect className="city__band" x={b.x} y={y + 34} width={b.w} height="5" fill={['#ff2a6d', '#00f0ff', '#fcee09'][i % 3]} style={{ animationDelay: `${i * 0.37}s` }} />}
            {i % 3 === 0 && <rect className="city__strip" x={b.x + b.w - 4} y={y} width="3" height={b.h} fill="#00f0ff" style={{ animationDelay: `${i * 0.5}s` }} />}
            {b.ant && (
              <>
                <line x1={b.x + b.w / 2} y1={y} x2={b.x + b.w / 2} y2={y - 60} stroke="#0c0d16" strokeWidth="3" />
                <circle className="city__beacon" cx={b.x + b.w / 2} cy={y - 60} r="3.5" fill="#ff003c" style={{ animationDelay: `${(i % 5) * 0.4}s` }} />
              </>
            )}
          </g>
        );
      })}
      {signs.map((s, i) => (
        <g key={i} className="city__sign" style={{ animationDelay: `${s.delay}s`, color: s.color }}>
          <rect x={s.x} y={s.y} width="30" height={s.text.length * 30 + 14} fill="rgba(8,9,13,.85)" stroke="currentColor" strokeWidth="2" />
          <text
            x={s.x + 15}
            y={s.y + (s.text.length * 30 + 14) / 2}
            fill="currentColor"
            fontFamily="Barlow Condensed, sans-serif"
            fontWeight="700"
            fontSize="24"
            textAnchor="middle"
            style={VERT}
          >
            {s.text}
          </text>
        </g>
      ))}
      {/* distant road: slow head/tail lights between the buildings */}
      <rect x="0" y="702" width={W} height="5" fill="#08080d" />
      <rect x="0" y="707" width={W} height="1" fill="rgba(255,42,109,.25)" />
      {TRAFFIC.map((c, i) => (
        <circle
          key={i}
          className={`city__tl ${c.rev ? 'is-rev' : ''}`}
          cx="0"
          cy={c.lane}
          r={c.r}
          fill={c.color}
          style={{ animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}
        />
      ))}
      {/* elevated rail */}
      <rect x="0" y="760" width={W} height="10" fill="#07070b" />
      <rect x="0" y="770" width={W} height="2" fill="rgba(0,240,255,.35)" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={i * 128 + 30} y="772" width="10" height="308" fill="#07070b" />
      ))}
      <g className="city__train">
        <rect x="0" y="738" width="520" height="22" fill="#10121b" />
        {Array.from({ length: 26 }, (_, i) => (
          <rect key={i} x={10 + i * 19.5} y="743" width="12" height="9" fill={i % 7 === 3 ? '#ff2a6d' : '#fcee09'} opacity=".85" />
        ))}
        <rect x="0" y="758" width="520" height="2" fill="#00f0ff" />
      </g>
    </svg>
  );
});

const Near = memo(function Near() {
  return (
    <svg className="city__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {/* left tower */}
      <polygon points="0,0 250,0 250,1080 0,1080" fill="#050508" />
      <polygon points="250,0 300,60 300,1080 250,1080" fill="#0a0a12" />
      <rect x="0" y="0" width="300" height="1080" fill="url(#wNear)" opacity=".6" />
      <g className="city__sign city__sign--big" style={{ color: '#ff2a6d' }}>
        <rect x="190" y="200" width="70" height="300" fill="rgba(8,9,13,.9)" stroke="currentColor" strokeWidth="4" />
        <text x="225" y="350" fill="currentColor" fontFamily="Barlow Condensed" fontWeight="700" fontSize="52" textAnchor="middle" style={VERT}>
          夜市
        </text>
      </g>
      {/* right tower */}
      <polygon points="1660,0 1920,0 1920,1080 1640,1080 1640,40" fill="#050508" />
      <rect x="1640" y="0" width="280" height="1080" fill="url(#wNear)" opacity=".5" />
      <g className="city__sign city__sign--big" style={{ color: '#fcee09', animationDelay: '2.3s' }}>
        <rect x="1790" y="140" width="76" height="340" fill="rgba(8,9,13,.92)" stroke="currentColor" strokeWidth="4" />
        <text x="1828" y="310" fill="currentColor" fontFamily="Barlow Condensed" fontWeight="700" fontSize="54" textAnchor="middle" style={VERT}>
          ラーメン
        </text>
      </g>
      {/* fire escapes + AC units on the left tower */}
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} stroke="#15161f" strokeWidth="3" fill="none">
          <path d={`M40 ${300 + i * 110} L180 ${300 + i * 110} M40 ${300 + i * 110} L40 ${270 + i * 110} M180 ${300 + i * 110} L180 ${270 + i * 110} M60 ${300 + i * 110} L160 ${410 + i * 110}`} />
          <rect x="196" y={330 + i * 110} width="34" height="24" fill="#101119" />
        </g>
      ))}
      {/* big video screen on the right tower */}
      <g>
        <rect x="1676" y="540" width="200" height="300" fill="#08090d" stroke="#2a2d3c" strokeWidth="6" />
        <rect className="city__screen" x="1684" y="548" width="184" height="284" fill="url(#screenGrad)" />
        <g className="city__screen-art">
          <circle cx="1776" cy="690" r="54" fill="none" stroke="#fcee09" strokeWidth="5" />
          <circle cx="1776" cy="690" r="22" fill="#ff003c" />
          <path d="M1700 690 Q1776 610 1852 690 Q1776 770 1700 690 Z" fill="none" stroke="#00f0ff" strokeWidth="4" />
        </g>
        <rect x="1684" y="548" width="184" height="284" fill="url(#scanPat)" />
      </g>
      {/* hanging cables */}
      <path d="M300 120 Q 960 330 1640 160" stroke="#050508" strokeWidth="3" fill="none" />
      <path d="M300 180 Q 900 420 1640 260" stroke="#050508" strokeWidth="2" fill="none" />
      <path d="M300 60 Q 1100 260 1640 90" stroke="#050508" strokeWidth="2" fill="none" />
    </svg>
  );
});

const ADS = [
  { title: 'NEUROGRID', sub: 'THINK FASTER // UPGRADE TODAY', color: 'cyan' },
  { title: 'ZERO-G RAMEN', sub: '零 // HOT IN ANY GRAVITY', color: 'pink' },
  { title: 'DREAM IN CHROME', sub: 'SYNAPSE+ IMPLANT CLINIC', color: 'yellow' },
];

function Defs() {
  const win = (id: string, color: string, seed: number, density: number) => {
    const r = rng(seed);
    const cells: ReactElement[] = [];
    for (let row = 0; row < 8; row++)
      for (let col = 0; col < 6; col++)
        if (r() < density)
          cells.push(<rect key={`${row}-${col}`} x={col * 14 + 3} y={row * 14 + 4} width="7" height="6" fill={color} opacity={(0.35 + r() * 0.65).toFixed(2)} />);
    return (
      <pattern id={id} width="84" height="112" patternUnits="userSpaceOnUse">
        {cells}
      </pattern>
    );
  };
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {win('wYellow', '#fcee09', 3, 0.32)}
        {win('wCyan', '#00f0ff', 5, 0.26)}
        {win('wPink', '#ff2a6d', 8, 0.2)}
        {win('wDim', '#c9b6ff', 11, 0.12)}
        {win('wNear', '#fcee09', 13, 0.08)}
        <linearGradient id="screenGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b0a3a" />
          <stop offset="1" stopColor="#0b2640" />
        </linearGradient>
        <pattern id="scanPat" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="2" fill="rgba(0,0,0,.35)" />
        </pattern>
        <linearGradient id="hazeFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#ff2a6d" stopOpacity="0" />
          <stop offset="1" stopColor="#ff003c" stopOpacity="0.28" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Layered, parallaxing Night City. Fixed behind the whole site. */
export function NightCity() {
  const root = useRef<HTMLDivElement>(null);

  // neon trouble on a FEW chosen signs only (two big signs, two vertical signs, one billboard). Each has its own
  // clock: a faint electrical hum between events, and now and then a dim, a stutter, a short surge or a brief
  // drop-out. At most one sign misbehaves at a time. Brightness rides on top of the time-of-day level via
  // --neon-o (opacity factor, <=1) and --neon-b (brightness filter). Paused when the tab is hidden.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current;
    if (!el) return;
    const big = Array.from(el.querySelectorAll<HTMLElement | SVGElement>('.city__sign--big'));
    const small = Array.from(el.querySelectorAll<HTMLElement | SVGElement>('.city__sign:not(.city__sign--big)'));
    const ads = Array.from(el.querySelectorAll<HTMLElement>('.city__ad-inner'));
    const chosen = [...big.slice(0, 2), small[1], small[small.length - 2], ads[1]].filter(Boolean) as (HTMLElement | SVGElement)[];
    type Ev = { t0: number; steps: [number, number][] }; // [time ms from t0, level]
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const now0 = performance.now();
    const st = chosen.map((node, i) => {
      node.setAttribute('data-neon', '');
      return { node, f1: rnd(0.6, 1.4), f2: rnd(2.5, 4.5), ph: rnd(0, 6.3), next: now0 + 2500 + i * rnd(2500, 4500), ev: null as Ev | null };
    });
    const makeEvent = (): [number, number][] => {
      const k = Math.random();
      if (k < 0.38) {
        // stutter: a few rapid on/off steps
        const out: [number, number][] = [];
        let t = 0;
        for (let n = 0, m = 3 + ((Math.random() * 4) | 0); n < m; n++) {
          out.push([t, rnd(0.12, 0.4)]);
          t += rnd(40, 110);
          out.push([t, rnd(0.8, 1.05)]);
          t += rnd(50, 160);
        }
        out.push([t, 1]);
        return out;
      }
      if (k < 0.62) {
        // brown-out: sags, wavers, recovers
        const d = rnd(700, 1800);
        return [[0, 0.75], [120, 0.5], [d * 0.5, 0.58], [d * 0.8, 0.45], [d, 0.9], [d + 90, 0.6], [d + 180, 1]];
      }
      if (k < 0.82) {
        // surge: briefly over-bright
        const d = rnd(250, 550);
        return [[0, 1.18], [d * 0.4, 1.28], [d, 1.08], [d + 120, 1]];
      }
      // glitch: one very short drop-out
      return [[0, 0.1], [rnd(45, 80), 1]];
    };
    let raf = 0;
    let last = 0;
    let busy = -1; // index of the sign currently misbehaving
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden || now - last < 33) return; // ~30 fps is plenty for neon
      last = now;
      const t = now / 1000;
      st.forEach((s, i) => {
        let lvl = 1 + Math.sin(t * s.f1 * 6.28 + s.ph) * 0.035 + Math.sin(t * s.f2 * 6.28 + s.ph * 1.7) * 0.02; // hum
        if (!s.ev && now > s.next && busy < 0) {
          s.ev = { t0: now, steps: makeEvent() };
          busy = i;
        }
        if (s.ev) {
          const dt = now - s.ev.t0;
          const steps = s.ev.steps;
          let v = 1;
          for (const [at, l] of steps) if (dt >= at) v = l;
          lvl *= v;
          if (dt > steps[steps.length - 1][0]) {
            s.ev = null;
            busy = -1;
            s.next = now + rnd(8000, 22000); // own irregular timing per sign
          }
        }
        s.node.style.setProperty('--neon-o', Math.min(1, lvl).toFixed(3));
        s.node.style.setProperty('--neon-b', Math.max(1, lvl).toFixed(3));
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      st.forEach((s) => s.node.removeAttribute('data-neon'));
    };
  }, []);

  return (
    <div className="city" aria-hidden="true" ref={root}>
      <Defs />
      <div className="city__sky">
        <div className="city__moon" />
        <div className="city__beam city__beam--a" />
        <div className="city__beam city__beam--b" />
        {/* time of day: sky tints (see useAtmosphere) */}
        <div className="city__sky-day" />
        <div className="city__sky-dusk" />
      </div>
      <div className="city__stage">
        <div className="city__layer city__layer--mega">
          <Mega />
        </div>
        <Traffic />
        <div className="city__layer city__layer--far">
          <Far />
        </div>
        <div className="city__layer city__layer--mid">
          <Mid />
          {ADS.map((ad, i) => (
            <div key={ad.title} className={`city__ad city__ad--${i} acc-${ad.color}`}>
              <div className="city__ad-inner">
                <strong>{ad.title}</strong>
                <span>{ad.sub}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="city__layer city__layer--near">
          <Near />
        </div>
      </div>
      {/* time of day: light on the buildings themselves */}
      <div className="city__light-day" />
      <div className="city__light-dusk" />
      <div className="city__street">
        <div className="city__reflect" />
        <span className="city__streak" />
        <span className="city__streak city__streak--b" />
        <span className="city__streak city__streak--c" />
      </div>
      <div className="city__steam">
        <i /><i /><i /><i />
      </div>
      <div className="city__fog" />
      <div className="city__shade" />
    </div>
  );
}
