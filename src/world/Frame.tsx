// Drawing-sheet border (Build decisions e): one hairline inset from the screen edge, zone letters along the top
// (A to J, A to E on portrait) with a tick at each zone boundary. Static, no per-frame work. The sheet numbers
// along the bottom are the gauge (Gauge.tsx), the current sheet's title block is TitleBlock.tsx. The margins are
// the --sb-* custom properties in globals.css, shared with the nav, the gauge and the title block.
const ZONES = 'ABCDEFGHIJ'.split('');

export function Frame() {
  return (
    <div data-chrome aria-hidden className="pointer-events-none fixed inset-0 z-40 text-drafting">
      <div className="sheet-border absolute" />
      <ol className="sheet-zones absolute grid">
        {ZONES.map((z, i) => (
          <li key={z} className={i >= 5 ? 'portrait:hidden' : undefined}>
            {z}
          </li>
        ))}
      </ol>
    </div>
  );
}
