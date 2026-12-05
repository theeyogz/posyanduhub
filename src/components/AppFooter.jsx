export default function AppFooter({ variant = "ibu" }) {
  if (variant === "kader") {
    return null;
  }

  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <span>&copy; 2026 Posyandu Hub. Pelayanan Kesehatan Keluarga Terpadu.</span>
        <div className="footer-links">
          <span>Pusat Bantuan</span>
          <span>&bull;</span>
          <span>Kebijakan Privasi</span>
        </div>
      </div>
    </footer>
  );
}
