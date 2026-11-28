import { defineConfig } from "vite";

export default defineConfig({
  base: "/not-the-end-owlbear/",
  server: {
    host: true,
    cors: {
      origin: "https://www.owlbear.rodeo",
    },
  },
});
