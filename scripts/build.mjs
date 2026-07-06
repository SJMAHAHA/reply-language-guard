import { build as buildContent } from "esbuild";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

execFileSync(process.execPath, [resolve(root, "node_modules/vite/bin/vite.js"), "build"], {
  cwd: root,
  stdio: "inherit",
});

mkdirSync(resolve(root, "dist/icons"), { recursive: true });
copyFileSync(
  resolve(root, "node_modules/@tabler/icons/icons/outline/shield-check.svg"),
  resolve(root, "dist/icons/shield-check.svg"),
);

await buildContent({
  entryPoints: [resolve(root, "src/content.js")],
  bundle: true,
  outfile: resolve(root, "dist/content.js"),
  format: "iife",
  target: ["chrome120"],
  minify: true,
  sourcemap: false,
  legalComments: "none",
});

console.log("Extension bundle ready in dist/");
