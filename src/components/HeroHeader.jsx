import Navbar from "./Navbar";

export default function HeroHeader({
  activePage,
  user,
  onNavigate,
  onLogout,
  hasOverlap = false,
  children,
}) {
  return (
    <>
      <Navbar activePage={activePage} user={user} onNavigate={onNavigate} onLogout={onLogout} />
      <header className={`hero-header ${hasOverlap ? "has-overlap" : ""}`}>
        <div className="hero-bg-decor" aria-hidden="true" />
        <div className="hero-inner">{children}</div>
      </header>
    </>
  );
}
