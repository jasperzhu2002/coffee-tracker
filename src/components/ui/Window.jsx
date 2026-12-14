/** Retro window: dark title bar + bordered body with a hard bottom-right shadow. */
export default function Window({ title, aside, children, className = '' }) {
  return (
    <section className={`window ${className}`}>
      <header className="window-titlebar">
        <h2 className="window-title">{title}</h2>
        {aside && <span className="window-aside">{aside}</span>}
      </header>
      <div className="window-body">{children}</div>
    </section>
  );
}
