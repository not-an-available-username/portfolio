import { SCREENS, useSystem, type ScreenId } from '../../lib/system';

/** Bold "next screen" control at the bottom of every inner screen. `to` overrides the default next screen. */
export function NextScreen({ from, to }: { from: ScreenId; to?: ScreenId }) {
  const { go, sfx } = useSystem();
  const i = SCREENS.findIndex((s) => s.id === from);
  const next = to ? SCREENS.find((s) => s.id === to)! : SCREENS[(i + 1) % SCREENS.length];
  return (
    <div className="next">
      <button
        className="next__btn"
        onClick={() => {
          sfx('click');
          go(next.id);
        }}
      >
        <span className="next__label t-display">{next.id === 'home' ? 'Back to start' : next.label}</span>
        <span className="next__arrow" aria-hidden="true">
          ▶
        </span>
      </button>
    </div>
  );
}
