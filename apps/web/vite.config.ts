import { createLogger, defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

// @tanstack/react-router ships "use client" directives that Rolldown cannot keep.
// They mean nothing in this app, so the build stays quiet about them.
const logger = createLogger();
const warn = logger.warn.bind(logger);
const warnOnce = logger.warnOnce.bind(logger);
logger.warn = (msg, options) => {
  if (msg.includes("MODULE_LEVEL_DIRECTIVE")) return;
  warn(msg, options);
};
logger.warnOnce = (msg, options) => {
  if (msg.includes("MODULE_LEVEL_DIRECTIVE")) return;
  warnOnce(msg, options);
};

/**
 * One app, no backend: every screen reads from the seeded data in `src/lib`.
 * `build` emits Vercel's Build Output API layout through Nitro; dev is plain Vite.
 */
export default defineConfig(({ command }) => ({
  customLogger: logger,
  server: { port: 8080, host: "0.0.0.0" },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    // The Vercel project's root is the repository root, so the Build Output
    // (`.vercel/output`) has to be written there. Nitro's vercel preset would
    // otherwise put it in apps/web/.vercel/output and Vercel would not see it.
    ...(command === "build" ? [nitro({ preset: "vercel", output: { dir: "../../.vercel/output" } })] : []),
    viteReact(),
  ],
}));
