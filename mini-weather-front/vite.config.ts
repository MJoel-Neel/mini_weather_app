import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"
import { loadEnv } from "vite"
import type { Plugin } from "vite"

const DEFAULT_SITE_URL = "https://mjminiweatherapp.vercel.app"

/** Remplace %VITE_SITE_URL% dans index.html (canonical, Open Graph, JSON-LD). */
function siteUrlPlugin(siteUrl: string): Plugin {
  return {
    name: "site-url",
    transformIndexHtml: { order: "pre", handler: (html) => html.replaceAll("%VITE_SITE_URL%", siteUrl) },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_")
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "")
  return {
  plugins: [react(), tailwindcss(), siteUrlPlugin(siteUrl)],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@shared": path.resolve(import.meta.dirname, "../shared"),
    },
  },
  server: { fs: { allow: [".."] } },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
}
})
