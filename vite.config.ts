import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: true,
    cors: {
      origin: "https://www.owlbear.rodeo",
    },
  },
});
