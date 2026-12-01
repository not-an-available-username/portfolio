/** Subtle, constant screen texture: scanlines, film grain, vignette. No random glitching. */
export function ScreenFX() {
  return (
    <div className="screenfx" aria-hidden="true">
      <div className="screenfx__scan" />
      <div className="screenfx__noise" />
      <div className="screenfx__vignette" />
    </div>
  );
}
