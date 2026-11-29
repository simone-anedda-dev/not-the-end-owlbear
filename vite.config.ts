import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

const BASE = "/not-the-end-owlbear/";
const PRODUCTION_URL = `https://simone-anedda-dev.github.io${BASE}`;
const OWLBEAR_ORIGIN = "https://www.owlbear.rodeo";

/**
 * The published manifest uses absolute GitHub Pages URLs. During `npm run dev` this
 * serves a copy whose URLs point at the dev server instead, so adding
 * http://localhost:5173/not-the-end-owlbear/manifest.json to Owlbear loads local code.
 * Production builds are unaffected.
 */
function devManifest(): Plugin {
  return {
    name: "not-the-end-dev-manifest",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(`${BASE}manifest.json`, (req, res) => {
        const manifest = readFileSync(new URL("./public/manifest.json", import.meta.url), "utf8");
        const origin = `http://${req.headers.host ?? "localhost:5173"}${BASE}`;
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Access-Control-Allow-Origin", OWLBEAR_ORIGIN);
        res.setHeader("Cache-Control", "no-store");
        res.end(manifest.replaceAll(PRODUCTION_URL, origin));
      });
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [devManifest()],
  server: {
    host: true,
    cors: {
      origin: OWLBEAR_ORIGIN,
    },
  },
});
