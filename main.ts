// Latch Silver Fiddle — boost-x-daily-20261229-2000 entry.
// Reads the declared quote posts, checks each URL for shape and duplicates, and mirrors
// POSTS.json into the output directory the harness hands us.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}
const posts = parsed.posts as unknown[];
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected between 1 and 4 posts, found ${posts.length}`);
}

const pattern = /^https:\/\/x\.com\/sjwlowic\/status\/(\d+)$/;
const ids = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string") throw new Error(`post is not a string: ${String(entry)}`);
  const m = entry.match(pattern);
  if (!m) throw new Error(`unexpected post url: ${entry}`);
  if (ids.has(m[1])) throw new Error(`duplicate post id: ${m[1]}`);
  ids.add(m[1]);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2] ?? ".";
mkdirSync(outDir, { recursive: true });
const payload = JSON.stringify({ posts }, null, 2) + "\n";
writeFileSync(join(outDir, "POSTS.json"), payload);
console.log(`validated and mirrored ${posts.length} quote posts into ${outDir}`);
