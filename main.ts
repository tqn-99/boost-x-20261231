// Boost-X Daily 20261231 entry: salin POSTS.json tervalidasi ke direktori output grader.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  throw new Error("POSTS.json harus berbentuk {\"posts\":[...]}");
}
const posts: unknown[] = data.posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`jumlah post harus 1-4, dapat ${posts.length}`);
}
for (const p of posts) {
  if (typeof p !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(p)) {
    throw new Error(`link tidak valid format /status/<id>: ${String(p)}`);
  }
}

// Validasi tambahan: link harus unik dan ID status tidak boleh berulang.
const seenLinks = new Set<string>();
const seenIds = new Set<string>();
for (const p of posts as string[]) {
  if (seenLinks.has(p)) throw new Error(`link duplikat: ${p}`);
  seenLinks.add(p);
  const id = p.split("/status/")[1];
  if (seenIds.has(id)) throw new Error(`ID status duplikat: ${id}`);
  seenIds.add(id);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }) + "\n");
console.log(`wrote ${posts.length} posts to ${join(outDir, "POSTS.json")}`);
