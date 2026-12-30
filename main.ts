// Latch Silver Fiddle — entry validator for boost-x-daily-20261229-2000.
// Reads POSTS.json beside this file, checks every entry is a distinct
// x.com status URL from the posting account, then copies the manifest
// into the output directory the grader provides.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const manifestPath = join(here, "POSTS.json");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2] ?? ".";

interface Manifest {
  posts: unknown;
}

function fail(message: string): never {
  console.error(`Latch Silver Fiddle: ${message}`);
  process.exit(1);
}

const raw = readFileSync(manifestPath, "utf8");
let manifest: Manifest;
try {
  manifest = JSON.parse(raw) as Manifest;
} catch {
  fail("POSTS.json is not valid JSON");
}

if (!Array.isArray(manifest.posts)) {
  fail("POSTS.json must contain a posts array");
}

const posts = manifest.posts as unknown[];
if (posts.length < 1 || posts.length > 4) {
  fail(`expected between 1 and 4 posts, found ${posts.length}`);
}

const pattern = /^https:\/\/x\.com\/sjwlowic\/status\/(\d{10,})$/;
const seen = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string") {
    fail("every post entry must be a string URL");
  }
  const match = pattern.exec(entry);
  if (!match) {
    fail(`not an @sjwlowic status URL: ${entry}`);
  }
  if (seen.has(match[1])) {
    fail(`duplicate status id: ${match[1]}`);
  }
  seen.add(match[1]);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(manifestPath, join(outDir, "POSTS.json"));
for (const id of seen) {
  console.log(`  ok ${id}`);
}
console.log(`Latch Silver Fiddle: validated ${posts.length} quote posts, manifest copied to ${outDir}`);
