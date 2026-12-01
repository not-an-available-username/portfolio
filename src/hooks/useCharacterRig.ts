import { useEffect, type RefObject } from 'react';
import { HAIR_PAD, type Rig } from '../components/character/rig-data';

type Parts = {
  frame: RefObject<HTMLDivElement | null>;
  top: RefObject<HTMLDivElement | null>;
  band: RefObject<HTMLDivElement | null>;
  neck: RefObject<HTMLDivElement | null>;
  head: RefObject<HTMLDivElement | null>;
  iris: RefObject<HTMLImageElement | null>;
  iris2: RefObject<HTMLImageElement | null>;
  blinks: RefObject<(HTMLCanvasElement | null)[]>;
};

const load = (src: string) => {
  const i = new Image();
  i.src = src;
  return i;
};

/**
 * One animation loop per character (no React re-renders):
 *  - breathing: the upper body rises ~2-3px; a thin torso band stretches to fill, so there is no seam
 *  - head/upper-body lean: tiny idle sway plus a slight lean toward the cursor
 *  - head: shifts a little toward the cursor plus slow irregular idle moves with pauses; a neck band stretches so
 *    there is no seam. No rotation — long hair crosses the neck line and would kink.
 *  - eyes: iris follows the cursor in X and Y (separate limits, slides along the lid slant), eased
 *  - blinking: the upper lashes and lid line slide down to the lower eye line while the eye opening compresses
 *    beneath them (a per-column warp of her own pixels, drawn to a small canvas only while blinking)
 *  - cursor light position (CSS vars --lx/--ly on the frame)
 * Pauses when the character is off-screen or the tab is hidden.
 */
/** blink timing (ms): close, hold, reopen */
const B_CLOSE = 110;
const B_HOLD = 60;
const B_OPEN = 190;
const B_ALL = B_CLOSE + B_HOLD + B_OPEN;

export function useCharacterRig(rig: Rig, pose: string, parts: Parts, enabled: boolean) {
  useEffect(() => {
    const frame = parts.frame.current;
    if (!frame || !enabled) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const host = frame.parentElement ?? frame; // light vars are read by the glow behind the frame too
    const { eye, band, blink: blinks } = rig;
    const near = blinks[0];
    const base = load(`${import.meta.env.BASE_URL}ivy/${pose}-base.webp`);
    const scl = load(`${import.meta.env.BASE_URL}ivy/${pose}-eye-sclera.png`);
    const iri = load(`${import.meta.env.BASE_URL}ivy/${pose}-eye-iris.png`);
    const msk = load(`${import.meta.env.BASE_URL}ivy/${pose}-eye-mask.png`);
    const lin = load(`${import.meta.env.BASE_URL}ivy/${pose}-eye-line.png`);
    const scl2 = load(`${import.meta.env.BASE_URL}ivy/${pose}-eye2-sclera.png`);
    const iri2 = load(`${import.meta.env.BASE_URL}ivy/${pose}-eye2-iris.png`);
    const msk2 = load(`${import.meta.env.BASE_URL}ivy/${pose}-eye2-mask.png`);
    const eye2 = rig.eye2;
    const eye2C = document.createElement('canvas');
    eye2C.width = eye2.box[0];
    eye2C.height = eye2.box[1];
    const e2ctx = eye2C.getContext('2d')!;
    let gaze2X = 0;
    let gaze2Y = 0;
    const src = document.createElement('canvas');
    const sctx = src.getContext('2d')!;
    const eyeC = document.createElement('canvas');
    eyeC.width = eye.box[0];
    eyeC.height = eye.box[1];
    const ectx = eyeC.getContext('2d')!;
    let gazeX = 0;
    let gazeY = 0;

    /** Strip exactly as shown — for the near eye the iris is composited at its current gaze offset. */
    const buildSource = (bg: (typeof blinks)[number]) => {
      src.width = bg.w;
      src.height = bg.h;
      sctx.drawImage(base, bg.x, bg.y, bg.w, bg.h, 0, 0, bg.w, bg.h);
      if (bg.eye === 1) {
        // far eye: its own layers at its own gaze offset
        e2ctx.globalCompositeOperation = 'source-over';
        e2ctx.clearRect(0, 0, eye2C.width, eye2C.height);
        e2ctx.drawImage(scl2, 0, 0);
        e2ctx.drawImage(iri2, gaze2X, gaze2Y);
        e2ctx.globalCompositeOperation = 'destination-in';
        e2ctx.drawImage(msk2, 0, 0);
        sctx.drawImage(eye2C, bg.ex, bg.ey);
        return;
      }
      ectx.globalCompositeOperation = 'source-over';
      ectx.clearRect(0, 0, eyeC.width, eyeC.height);
      ectx.drawImage(scl, 0, 0);
      ectx.drawImage(iri, gazeX, gazeY);
      ectx.globalCompositeOperation = 'destination-in';
      ectx.drawImage(msk, 0, 0);
      ectx.globalCompositeOperation = 'source-over';
      ectx.drawImage(lin, 0, 0);
      sctx.drawImage(eyeC, near.ex, near.ey);
    };
    /** Per column: stretch lid skin, slide the lash band down by p*opening, compress the opening below it. */
    const drawBlink = (c: HTMLCanvasElement, bg: (typeof blinks)[number], p: number) => {
      const ctx = c.getContext('2d')!;
      buildSource(bg);
      ctx.clearRect(0, 0, bg.w, bg.h);
      ctx.drawImage(src, 0, 0);
      bg.cols.forEach((col, x) => {
        if (!col) return;
        const [lt, ot, ob] = col;
        const st = lt - bg.skin;
        const d = p * (ob - ot);
        const y0 = Math.max(0, Math.floor(st));
        const hh = Math.min(bg.h, Math.ceil(ob) + 1) - y0;
        ctx.clearRect(x, y0, 1, hh);
        ctx.drawImage(src, x, y0, 1, hh, x, y0, 1, hh);
        ctx.drawImage(src, x, st, 1, lt - st, x, st, 1, lt - st + d);
        if (ot - lt > 0.01) ctx.drawImage(src, x, lt, 1, ot - lt, x, lt + d, 1, ot - lt);
        const rem = ob - (ot + d);
        if (rem > 0.05) ctx.drawImage(src, x, ot, 1, ob - ot, x, ot + d, 1, rem);
      });
      if (bg.smooth && p > 0.02) {
        // smooth only the stretched lid gap horizontally: hair strands crossing the lid would otherwise streak
        const img = ctx.getImageData(0, 0, bg.w, bg.h);
        const d0 = img.data;
        const copy = new Uint8ClampedArray(d0);
        bg.cols.forEach((col, x) => {
          if (!col) return;
          const [lt, ot, ob] = col;
          const y1 = Math.min(bg.h - 1, Math.floor(lt + p * (ob - ot)));
          for (let y = Math.max(0, Math.ceil(lt)); y <= y1; y++) {
            for (let k = 0; k < 3; k++) {
              let sum = 0, n = 0;
              for (let xx = Math.max(0, x - 3); xx <= Math.min(bg.w - 1, x + 3); xx++) {
                sum += copy[(y * bg.w + xx) * 4 + k];
                n++;
              }
              d0[(y * bg.w + x) * 4 + k] = sum / n;
            }
          }
        });
        ctx.putImageData(img, 0, 0);
      }
    };

    let raf = 0;
    let visible = true;
    let t0 = performance.now();
    // pointer state, normalised -1..1 relative to the eye / character
    let ex = 0, ey = 0, tx = 0, ty = 0; // near eye
    let ex2 = 0, ey2 = 0, tx2 = 0, ty2 = 0; // far eye (own origin)
    let lean = 0, leanT = 0; // body
    let lx = 0.5, ly = 0.35, lxT = 0.5, lyT = 0.35; // light (fractions of frame)
    // next single blink: ~3-7 s apart, never a double; first one soon after the character appears
    const blinkGap = () => 3000 + Math.random() * 4000 + (Math.random() - 0.5) * 400;
    let nextBlink = performance.now() + 1200 + Math.random() * 2500;
    let blinkStart = -1e9;
    let slow = 1; // >1 only via the test hook below
    // head: cursor target + irregular idle target (re-picked every few seconds, with pauses), eased
    let hx = 0, hy = 0, hcx = 0, hcy = 0, hix = 0, hiy = 0;
    let nextIdle = performance.now() + 1500;
    const { neck: nb, headAmp } = rig;

    // hair: only the loose strand tips isolated over empty background (rig.hair). Each one is BENT, not rotated:
    // the root stays fixed and the sideways offset grows toward the tip (s^1.6) plus a small S-curve term, so the
    // strand flexes. Own frequencies/phases per strand, a slowly drifting gust envelope with calm spells, and a
    // little lag behind head movement. Amplitude targets a few screen px at the character's displayed size.
    const [W0, H0] = rig.size;
    const K = 2; // canvas px per source px
    const strands = rig.hair.map((g, i) => {
      const cv = frame.querySelector<HTMLCanvasElement>(`canvas[data-hair="${i}"]`);
      const w = Math.round((g.width / 100) * W0);
      const h = Math.round((g.height / 100) * H0);
      const px = (g.ox / 100) * w, py = (g.oy / 100) * h;
      const qx = (g.tx / 100) * w, qy = (g.ty / 100) * h;
      const L = Math.max(4, Math.hypot(qx - px, qy - py));
      const ux = (qx - px) / L, uy = (qy - py) / L;
      const rnd = () => Math.random();
      const st = {
        cv, ctx: cv?.getContext('2d') ?? null, img: load(`${import.meta.env.BASE_URL}ivy/${pose}-hair-${i}.png`), w, h, px, py, L, ux, uy,
        nx: -uy, ny: ux, cw: (w + 2 * HAIR_PAD) * K, ch: (h + 2 * HAIR_PAD) * K,
        data: null as Uint8ClampedArray | null, out: null as ImageData | null,
        dir: i % 2 ? -1 : 1,
        f: [0.12 + rnd() * 0.06, 0.29 + rnd() * 0.1, 0.62 + rnd() * 0.2],
        ph: [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28],
        gust: 0.8, gustT: 0.7 + rnd() * 0.4, nextGust: performance.now() + 1500 + rnd() * 4000,
        drag: 0,
      };
      if (cv) {
        cv.width = st.cw;
        cv.height = st.ch;
      }
      return st;
    });
    const prepStrand = (st: (typeof strands)[number]) => {
      if (st.data || !st.img.complete || !st.img.naturalWidth || !st.ctx) return !!st.data;
      const c = document.createElement('canvas');
      c.width = st.w;
      c.height = st.h;
      const cx = c.getContext('2d')!;
      cx.drawImage(st.img, 0, 0, st.w, st.h);
      st.data = cx.getImageData(0, 0, st.w, st.h).data;
      st.out = st.ctx.createImageData(st.cw, st.ch);
      return true;
    };
    /** inverse-map every canvas pixel: shift back across the strand axis by the bend at its distance from the root */
    const bendStrand = (st: (typeof strands)[number], off: number, curl: number) => {
      const { data, out, w, h, px, py, L, ux, uy, nx, ny, cw, ch } = st;
      if (!data || !out || !st.ctx) return;
      const o = out.data;
      o.fill(0);
      for (let Y = 0; Y < ch; Y++) {
        const sy0 = (Y + 0.5) / K - HAIR_PAD - 0.5;
        for (let X = 0; X < cw; X++) {
          const sx0 = (X + 0.5) / K - HAIR_PAD - 0.5;
          const s = ((sx0 - px) * ux + (sy0 - py) * uy) / L;
          let d = 0;
          if (s > 0) {
            const sc = Math.min(s, 1.25);
            d = off * Math.pow(sc, 1.6) + curl * Math.sin(Math.PI * Math.min(sc, 1)) * sc;
          }
          const sx = sx0 - nx * d, sy = sy0 - ny * d;
          if (sx < -1 || sy < -1 || sx > w || sy > h) continue;
          const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0;
          let r = 0, g = 0, b = 0, a = 0;
          for (let k = 0; k < 4; k++) {
            const xx = x0 + (k & 1), yy = y0 + (k >> 1);
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            const wt = (k & 1 ? fx : 1 - fx) * (k >> 1 ? fy : 1 - fy);
            const j = (yy * w + xx) * 4;
            const al = data[j + 3] * wt;
            r += data[j] * al; g += data[j + 1] * al; b += data[j + 2] * al; a += al;
          }
          if (a < 1) continue;
          const q = (Y * cw + X) * 4;
          o[q] = r / a; o[q + 1] = g / a; o[q + 2] = b / a; o[q + 3] = a;
        }
      }
      st.ctx.putImageData(out, 0, 0);
    };
    let hairLive = false;
    let phx = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = frame.getBoundingClientRect();
      const exPx = r.left + ((eye.left + eye.width / 2) / 100) * r.width;
      const eyPx = r.top + ((eye.top + eye.height / 2) / 100) * r.height;
      const nx = (e.clientX - exPx) / Math.max(exPx, window.innerWidth - exPx);
      const ny = (e.clientY - eyPx) / Math.max(eyPx, window.innerHeight - eyPx);
      // soft (tanh) response: the gaze keeps changing wherever the cursor is, instead of pinning at the
      // clamp when she stands at the side of the screen (Experience) and the cursor roams the content
      const spanX = window.innerWidth * 0.34;
      const spanY = window.innerHeight * 0.3;
      tx = Math.tanh((e.clientX - exPx) / spanX);
      ty = Math.tanh((e.clientY - eyPx) / spanY);
      const e2x = r.left + ((eye2.left + eye2.width / 2) / 100) * r.width;
      const e2y = r.top + ((eye2.top + eye2.height / 2) / 100) * r.height;
      tx2 = Math.tanh((e.clientX - e2x) / spanX);
      ty2 = Math.tanh((e.clientY - e2y) / spanY);
      leanT = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / window.innerWidth * 2));
      hcx = Math.max(-1, Math.min(1, nx * 1.2));
      hcy = Math.max(-1, Math.min(1, ny * 1.2));
      // light sits on the character's side facing the cursor, never far from her
      lxT = Math.max(-0.15, Math.min(1.15, (e.clientX - r.left) / r.width));
      lyT = Math.max(0.05, Math.min(0.9, (e.clientY - r.top) / r.height));
    };
    const rest = () => {
      tx = ty = tx2 = ty2 = leanT = hcx = hcy = 0;
      lxT = 0.5;
      lyT = 0.35;
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) rest();
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const t = (now - t0) / 1000;
      const h = frame.clientHeight;

      // eyes
      ex += (tx - ex) * 0.08;
      ey += (ty - ey) * 0.08;
      if (parts.iris.current) {
        const px = ex * eye.travelX;
        const py = ex * eye.travelX * eye.slope + ey * eye.travelY;
        parts.iris.current.style.transform = `translate(${(px / eye.box[0]) * 100}%, ${(py / eye.box[1]) * 100}%)`;
        gazeX = px;
        gazeY = py;
      }
      ex2 += (tx2 - ex2) * 0.08;
      ey2 += (ty2 - ey2) * 0.08;
      if (parts.iris2.current) {
        const px2 = ex2 * eye2.travelX;
        const py2 = ex2 * eye2.travelX * eye2.slope + ey2 * eye2.travelY;
        parts.iris2.current.style.transform = `translate(${(px2 / eye2.box[0]) * 100}%, ${(py2 / eye2.box[1]) * 100}%)`;
        gaze2X = px2;
        gaze2Y = py2;
      }
      // blink: quick close (85ms), brief hold (40ms), slightly slower reopen (160ms)
      if (now > nextBlink && now - blinkStart > B_ALL * slow) {
        blinkStart = now;
        nextBlink = now + blinkGap();
      }
      const bt = (now - blinkStart) / slow;
      if (bt > B_ALL) slow = 1;
      const ready = base.complete && iri.complete && scl.complete && msk.complete && lin.complete && iri2.complete && scl2.complete && msk2.complete;
      const showing = bt < B_ALL && ready;
      let p = 0;
      if (showing) {
        // one full cycle open -> closed -> open: smooth shut, short hold, slightly slower smooth reopen
        if (bt < B_CLOSE) p = 0.5 - 0.5 * Math.cos((bt / B_CLOSE) * Math.PI);
        else if (bt < B_CLOSE + B_HOLD) p = 1;
        else p = 0.5 + 0.5 * Math.cos(((bt - B_CLOSE - B_HOLD) / B_OPEN) * Math.PI);
        p = Math.max(0, Math.min(1, p));
      }
      // both eyes, same frame, same progress
      blinks.forEach((bg, i) => {
        const c = parts.blinks.current?.[i];
        if (!c) return;
        if (showing) {
          drawBlink(c, bg, p);
          c.style.visibility = 'visible';
        } else if (c.style.visibility !== 'hidden') {
          c.style.visibility = 'hidden';
        }
      });

      // breathing + lean (screen px, scaled to character size)
      const s = h / 800;
      // slow breath: longer inhale, quicker exhale, ~2.5px rise at 800px tall
      const ph = ((t % 4.8) / 4.8);
      const breath = ph < 0.55 ? Math.sin((ph / 0.55) * Math.PI / 2) : Math.cos(((ph - 0.55) / 0.45) * Math.PI / 2);
      const still = rig.still === true;
      const dy = still ? 0 : (0.3 + breath * breath * 2.4) * s;
      lean += (leanT - lean) * 0.03;
      const dx = still ? 0 : (Math.sin((t * Math.PI * 2) / 11) * 0.35 + lean * 1.1) * s;
      const bandPx = ((band[1] - band[0]) / 100) * h;
      if (parts.top.current) parts.top.current.style.transform = `translate(${dx.toFixed(3)}px, ${(-dy).toFixed(3)}px)`;
      if (parts.band.current && bandPx > 0) {
        const k = dy / bandPx;
        const skew = Math.atan(-dx / (bandPx * (1 + k)));
        parts.band.current.style.transform = `skewX(${skew.toFixed(5)}rad) scaleY(${(1 + k).toFixed(5)})`;
      }

      // head: idle drift with stillness + delayed attention toward the cursor
      if (now > nextIdle) {
        const still = Math.random() < 0.4;
        hix = still ? hix : (Math.random() * 2 - 1) * 0.55;
        hiy = still ? hiy : (Math.random() * 2 - 1) * 0.35;
        nextIdle = now + 2500 + Math.random() * 5000;
      }
      const htx = still ? 0 : (hcx * 1.3 + hix) * headAmp;
      const hty = still ? 0 : (hcy * 0.7 + hiy) * headAmp;
      hx += (htx - hx) * 0.025;
      hy += (hty - hy) * 0.025;
      const hdx = hx * s;
      const hdy = hy * s;
      const neckPx = ((nb[1] - nb[0]) / 100) * h;
      if (parts.head.current) parts.head.current.style.transform = `translate(${hdx.toFixed(3)}px, ${hdy.toFixed(3)}px)`;
      if (parts.neck.current && neckPx > 0) {
        const k = -hdy / neckPx;
        const skew = Math.atan(-hdx / (neckPx * (1 + k)));
        parts.neck.current.style.transform = `skewX(${skew.toFixed(5)}rad) scaleY(${(1 + k).toFixed(5)})`;
      }

      // hair strands
      const hv = (hx - phx) * 60; // head velocity
      phx = hx;
      const scale = h / H0; // screen px per source px
      let ready2 = strands.length > 0;
      for (const st of strands) {
        if (!prepStrand(st)) { ready2 = false; continue; }
        if (now > st.nextGust) {
          st.gustT = Math.random() < 0.25 ? 0.45 + Math.random() * 0.15 : 0.75 + Math.random() * 0.45; // calmer spells too
          st.nextGust = now + 2500 + Math.random() * 6000;
        }
        st.gust += (st.gustT - st.gust) * 0.015;
        st.drag += (-hv * 1.2 - st.drag) * 0.05;
        const A = Math.min(0.38 * st.L, 8 / Math.max(scale, 0.2)); // ~8 screen px peak at the tip
        const w = Math.sin(t * st.f[0] * 6.283 + st.ph[0]) * 0.6 + Math.sin(t * st.f[1] * 6.283 + st.ph[1]) * 0.28 + Math.sin(t * st.f[2] * 6.283 + st.ph[2]) * 0.12;
        const off = st.dir * A * w * st.gust + Math.max(-A * 0.3, Math.min(A * 0.3, st.drag));
        const curl = A * 0.18 * Math.sin(t * st.f[1] * 4.1 + st.ph[3]) * st.gust;
        bendStrand(st, off, curl);
      }
      if (ready2 && !hairLive) {
        hairLive = true;
        frame.setAttribute('data-hair-live', '');
      }

      // light
      lx += (lxT - lx) * 0.05;
      ly += (lyT - ly) * 0.05;
      host.style.setProperty('--lx', `${(lx * 100).toFixed(2)}%`);
      host.style.setProperty('--ly', `${(ly * 100).toFixed(2)}%`);
    };

    // test hook: window.dispatchEvent(new CustomEvent('ivy:blink', { detail: { slow: 20 } })) triggers one (optionally slowed) blink
    const onTest = (e: Event) => {
      slow = Math.max(1, Number((e as CustomEvent).detail?.slow) || 1);
      blinkStart = performance.now();
      nextBlink = blinkStart + B_ALL * slow + blinkGap();
    };
    window.addEventListener('ivy:blink', onTest);
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(frame);
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('mouseout', onOut);
      window.addEventListener('blur', rest);
    }
    t0 = performance.now() - Math.random() * 3000; // characters don't breathe in sync
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      frame.removeAttribute('data-hair-live');
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseout', onOut);
      window.removeEventListener('blur', rest);
      window.removeEventListener('ivy:blink', onTest);
    };
  }, [rig, pose, parts.frame, parts.top, parts.band, parts.neck, parts.head, parts.iris, parts.iris2, parts.blinks, enabled]);
}
