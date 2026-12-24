/** Static atmospheric layer beneath the WebGL scene: gradient orbs + blueprint grid. */
export function AppBackdrop() {
  return (
    <div className="app-backdrop fixed inset-0 z-0" aria-hidden="true">
      <div className="app-backdrop__grid" />
      <span className="app-backdrop__orb app-backdrop__orb--1" />
      <span className="app-backdrop__orb app-backdrop__orb--2" />
      <span className="app-backdrop__orb app-backdrop__orb--3" />
    </div>
  );
}
