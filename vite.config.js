import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

function posyanduApiPlugin() {
  return {
    name: "posyandu-neon-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api")) return next();
        try {
          const { default: app } = await import("./server/app.js");
          return app(req, res, next);
        } catch (err) {
          return next(err);
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), posyanduApiPlugin()],
});
