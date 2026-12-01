import { Fragment, useRef, type CSSProperties } from 'react';
import { useCharacterRig } from '../../hooks/useCharacterRig';
import { useSystem } from '../../lib/system';
import { HAIR_PAD, RIG } from './rig-data';
import { useSpeech } from './SpeechBubble';

/**
 * Ivy, built from the supplied character sheet. Each pose is layered from the original pixels only:
 *   {pose}-base.webp       the pose with a few free-hanging strand tips lifted out
 *   {pose}-hair-N.png      those strand tips, swaying slightly around their roots
 *   {pose}-eye-*.png       visible eye split into white / iris / opening mask / crossing lash ink
 * Blinks warp her own lashes/lid down over the eye (see useCharacterRig); no extra eyelid art.
 * The upper body sits on a thin stretching torso band so it can breathe and lean without seams.
 * Her far eye is covered by hair strands in every pose (only a sliver of eyelid shows), so one iris moves.
 */
export type PoseName = 'stand' | 'sit' | 'arms' | 'call' | 'resume';

const ALT: Record<PoseName, string> = {
  stand: 'Ivy standing, tapping a floating holographic HUD',
  sit: 'Ivy sitting, looking through a holographic screen',
  arms: 'Ivy with arms crossed',
  call: 'Ivy touching her cybernetic earpiece, smiling slightly',
  resume: 'Ivy peeking out from behind the resume, holding its edge',
};

type Props = { pose?: PoseName; className?: string; decorative?: boolean };

const pct = (v: number) => `${v}%`;

export function CharacterArt({ pose = 'stand', className = '', decorative }: Props) {
  const { reduced } = useSystem();
  const rig = RIG[pose];
  const frame = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const neck = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const iris = useRef<HTMLImageElement>(null);
  const iris2 = useRef<HTMLImageElement>(null);
  const blinks = useRef<(HTMLCanvasElement | null)[]>([]);
  const parts = useRef({ frame, top, band, neck, head, iris, iris2, blinks }).current;
  useCharacterRig(rig, pose, parts, !reduced);
  const speech = useSpeech(frame, rig, pose);

  const [w, h] = rig.size;
  const [b0, b1] = rig.band;
  const [n0, n1] = rig.neck;
  const src = `${import.meta.env.BASE_URL}ivy/${pose}-base.webp`;
  const e = rig.eye;
  const e2 = rig.eye2;
  const inTop = (oy: number, hg: { top: number; height: number }) => hg.top + (hg.height * oy) / 100 < b0;

  const hairLayer = (i: number) => {
    const g = rig.hair[i];
    // static strand (shown under reduced motion / until the rig takes over) + a padded canvas the rig bends it in
    const padX = (HAIR_PAD / w) * 100;
    const padY = (HAIR_PAD / h) * 100;
    return (
      <Fragment key={i}>
        <img
          className="ivy__hair"
          data-hair-img={i}
          src={`${import.meta.env.BASE_URL}ivy/${pose}-hair-${i}.png`}
          alt=""
          draggable={false}
          style={{ left: pct(g.left), top: pct(g.top), width: pct(g.width), height: pct(g.height) }}
        />
        <canvas
          className="ivy__hair ivy__hair--bend"
          data-hair={i}
          style={{ left: pct(g.left - padX), top: pct(g.top - padY), width: pct(g.width + 2 * padX), height: pct(g.height + 2 * padY) }}
        />
      </Fragment>
    );
  };
  const pivotY = (g: { top: number; height: number; oy: number }) => g.top + (g.height * g.oy) / 100;
  const headHair = rig.hair.map((g, i) => (pivotY(g) < n0 ? i : -1)).filter((i) => i >= 0);
  const topHair = rig.hair.map((g, i) => (pivotY(g) >= n0 && inTop(g.oy, g) ? i : -1)).filter((i) => i >= 0);
  const lowHair = rig.hair.map((g, i) => (!inTop(g.oy, g) ? i : -1)).filter((i) => i >= 0);

  return (
    <div className={`ivy ivy--${pose} ${className}`}>
      <div className="ivy__glow" aria-hidden="true" />
      <div className="ivy__frame" ref={frame} style={{ aspectRatio: `${w} / ${h}`, ['--ar' as string]: w / h } as CSSProperties} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : ALT[pose]}>
        {/* lower body: static */}
        <div className="ivy__slice">
          <img className="ivy__art" src={src} alt="" draggable={false} decoding="async" style={{ clipPath: `inset(${b1}% 0 0 0)` }} />
          {lowHair.map(hairLayer)}
        </div>
        {/* torso band: stretches/skews so the upper body can move without a gap */}
        <div className="ivy__slice" ref={band} style={{ transformOrigin: `50% ${b1}%` }}>
          <img className="ivy__art" src={src} alt="" draggable={false} decoding="async" style={{ clipPath: `inset(${b0}% 0 ${100 - b1}% 0)` }} />
        </div>
        {/* upper body: breathes and leans; carries the neck band and head */}
        <div className="ivy__slice" ref={top}>
          <img className="ivy__art" src={src} alt="" draggable={false} decoding="async" style={{ clipPath: `inset(${n1}% 0 ${100 - b0}% 0)` }} />
          {topHair.map(hairLayer)}
          {/* neck band: stretches/skews so the head can shift without a gap */}
          <div className="ivy__slice" ref={neck} style={{ transformOrigin: `50% ${n1}%` }}>
            <img className="ivy__art" src={src} alt="" draggable={false} decoding="async" style={{ clipPath: `inset(${n0}% 0 ${100 - n1}% 0)` }} />
          </div>
          {/* head: idle + cursor-aware shift; eyes, blinks and strand tips ride on it */}
          <div className="ivy__slice" ref={head}>
            <img className="ivy__art" src={src} alt="" draggable={false} decoding="async" style={{ clipPath: `inset(0 0 ${100 - n0}% 0)` }} />
            {headHair.map(hairLayer)}
            <div
              className="ivy__eye"
              aria-hidden="true"
              style={
                {
                  left: pct(e.left),
                  top: pct(e.top),
                  width: pct(e.width),
                  height: pct(e.height),
                  WebkitMaskImage: `url(${import.meta.env.BASE_URL}ivy/${pose}-eye-mask.png)`,
                  maskImage: `url(${import.meta.env.BASE_URL}ivy/${pose}-eye-mask.png)`,
                } as CSSProperties
              }
            >
              <img src={`${import.meta.env.BASE_URL}ivy/${pose}-eye-sclera.png`} alt="" draggable={false} />
              <img ref={iris} className="ivy__iris" src={`${import.meta.env.BASE_URL}ivy/${pose}-eye-iris.png`} alt="" draggable={false} />
              <img className="ivy__line" src={`${import.meta.env.BASE_URL}ivy/${pose}-eye-line.png`} alt="" draggable={false} />
            </div>
            {/* far eye (seen through a gap in her hair): its own mask, iris layer and tracking limits */}
            <div
              className="ivy__eye"
              aria-hidden="true"
              style={
                {
                  left: pct(e2.left),
                  top: pct(e2.top),
                  width: pct(e2.width),
                  height: pct(e2.height),
                  WebkitMaskImage: `url(${import.meta.env.BASE_URL}ivy/${pose}-eye2-mask.png)`,
                  maskImage: `url(${import.meta.env.BASE_URL}ivy/${pose}-eye2-mask.png)`,
                } as CSSProperties
              }
            >
              <img src={`${import.meta.env.BASE_URL}ivy/${pose}-eye2-sclera.png`} alt="" draggable={false} />
              <img ref={iris2} className="ivy__iris" src={`${import.meta.env.BASE_URL}ivy/${pose}-eye2-iris.png`} alt="" draggable={false} />
            </div>
            {rig.blink.map((bg, i) => (
              <canvas
                key={i}
                ref={(el) => {
                  blinks.current[i] = el;
                }}
                className="ivy__blink"
                width={bg.w}
                height={bg.h}
                aria-hidden="true"
                style={{ left: pct((bg.x / w) * 100), top: pct((bg.y / h) * 100), width: pct((bg.w / w) * 100), height: pct((bg.h / h) * 100) }}
              />
            ))}
          </div>
        </div>
        {/* cursor light, only on the character's own pixels */}
        <div className="ivy__light" aria-hidden="true" style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` } as CSSProperties} />
      </div>
      {speech}
    </div>
  );
}
