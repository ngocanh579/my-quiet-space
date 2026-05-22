// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";

// Generate unique version file on Vite config resolution (starts of dev or build)
try {
  const publicDir = join(__dirname, "public");
  // Make sure public directory exists
  mkdirSync(publicDir, { recursive: true });
  const buildVersion = Date.now().toString();
  writeFileSync(join(publicDir, "version.json"), JSON.stringify({ version: buildVersion }));
  console.log(`[Version Generator] Successfully generated version.json with build tag: ${buildVersion}`);
} catch (err) {
  console.error("[Version Generator] Failed to generate version.json:", err);
}

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
// @cloudflare/vite-plugin builds from this — wrangler.jsonc main alone is insufficient.
export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
});
