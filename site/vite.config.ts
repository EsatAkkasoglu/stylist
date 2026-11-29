/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createReadStream, existsSync, statSync } from "node:fs";
import { join, normalize, sep } from "node:path";
import { pathToFileURL } from "node:url";
import type { IncomingMessage, ServerResponse } from "node:http";

const ROOT = join(import.meta.dirname, "..");

// Dev and preview: serve the real router (api/mcp.mjs) at /mcp and the SFX files at /sfx_library, like Vercel does.
type Middlewares = { use: (path: string, fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void };
function mountRouter(middlewares: Middlewares) {
  middlewares.use("/mcp", async (req, res) => {
    // a client that drops the socket mid-request must not take the whole dev/preview server down
    req.on("error", () => {});
    try {
      const { default: handler } = await import(pathToFileURL(join(ROOT, "api", "mcp.mjs")).href);
      let body = "";
      for await (const c of req) body += c;
      const r = req as typeof req & { body?: unknown };
      try { r.body = body ? JSON.parse(body) : undefined; } catch { res.statusCode = 400; res.end('{"jsonrpc":"2.0","error":{"code":-32700,"message":"Parse error"},"id":null}'); return; }
      const w = res as typeof res & { status: (c: number) => typeof w; json: (o: unknown) => void };
      w.status = c => { w.statusCode = c; return w; };
      w.json = o => { w.setHeader("content-type", "application/json"); w.end(JSON.stringify(o)); };
      await handler(r, w);
    } catch {
      if (!res.headersSent && !res.destroyed) { res.statusCode = 400; res.end(); }
    }
  });
  middlewares.use("/sfx_library", (req, res, next) => {
    const base = join(ROOT, "sfx_library");
    let rel: string;
    try { rel = decodeURIComponent((req.url ?? "/").split("?")[0] ?? "/"); } catch { return next(); }
    const p = normalize(join(base, rel));
    if (!p.startsWith(base + sep) || !existsSync(p) || !statSync(p).isFile()) return next();
    res.setHeader("content-type", p.endsWith(".mp3") ? "audio/mpeg" : p.endsWith(".wav") ? "audio/wav" : "text/plain");
    createReadStream(p).pipe(res);
  });
}
/** Build: preload the hero fonts (Bricolage, latin and latin-ext for Turkish). Without it they are found only
 * after CSS + render, and the swap shifts the hero on slow mobile (measured CLS 0.14-0.23; with preload ~0.05). */
function preloadHeroFonts(): Plugin {
  const WANT = /^bricolage-grotesque-latin(-ext)?-opsz-normal-[\w-]+\.woff2$/;
  return {
    name: "stylist-preload-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, ctx) {
        return Object.keys(ctx.bundle ?? {})
          .filter(f => WANT.test(f.split("/").pop() ?? ""))
          .map(f => ({ tag: "link", injectTo: "head" as const, attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${f}`, crossorigin: "" } }));
      },
    },
  };
}

function stylistRouter(): Plugin {
  return {
    name: "stylist-router",
    configureServer: server => mountRouter(server.middlewares),
    configurePreviewServer: server => mountRouter(server.middlewares),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), stylistRouter(), preloadHeroFonts()],
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
  },
});
