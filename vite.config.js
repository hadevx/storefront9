import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const BACKEND = "https://backend.webschema.online";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The backend only allows CORS (with credentials) from a handful of
    // whitelisted origins, and Vite's port is not one of them. Proxying /api
    // through the dev server keeps every request same-origin, so CORS never
    // applies and the session cookie is set normally (see src/config.js).
    proxy: {
      "/api": {
        target: BACKEND,
        changeOrigin: true,
        secure: true,
        cookieDomainRewrite: "",
      },
    },
  },
  build: {
    outDir: "build",
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        // Keep the large, rarely-changing libraries in their own chunks so they
        // stay cached across deploys, and so a visitor who never opens checkout
        // does not download the PayPal SDK wrapper.
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          redux: ["@reduxjs/toolkit", "react-redux"],
          gsap: ["gsap", "@gsap/react", "split-type"],
          motion: ["framer-motion"],
          paypal: ["@paypal/react-paypal-js"],
        },
      },
    },
  },
});
