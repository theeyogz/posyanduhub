export default function AppFooter({ variant = "ibu" }) {
  if (variant === "kader") {
    return null;
  }

  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <span>&copy; {currentYear} Posyandu Hub &middot; Pelayanan Kesehatan Balita RW 03.</span>
      </div>
    </footer>
  );
}
