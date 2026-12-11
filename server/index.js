import "dotenv/config";
import app from "./app.js";
import { isDatabaseConfigured } from "./db.js";

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`[PosyanduHub Backend] Listening on http://localhost:${PORT}`);
  if (!isDatabaseConfigured()) {
    console.warn(
      "[PosyanduHub Backend] Peringatan: DATABASE_URL belum diisi di .env. Salin .env.example menjadi .env dan masukkan Neon Connection String."
    );
  }
});
