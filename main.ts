// main.ts — Boost X entry.
//
// The entry itself is the X posts named in POSTS.json: up to 4 posts from
// one public account, each a quote of, or a direct reply to, a different
// post of @makefunai's pool. This program does the one thing the harness
// asks of it: it copies POSTS.json into the output directory, finishing
// with exit code 0 and writing the same bytes on every run. Nothing it
// writes is scored; the house reads POSTS.json from the repository and
// the posts themselves from X.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const botDir =
  process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(botDir, "out");

const postsPath = join(botDir, "POSTS.json");
const raw = readFileSync(postsPath, "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  throw new Error('POSTS.json must hold {"posts": [...]}');
}
if (data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must name 1 to 4 posts");
}
for (const url of data.posts) {
  if (
    typeof url !== "string" ||
    !/^https?:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\//.test(url)
  ) {
    throw new Error(`Not an X post address: ${url}`);
  }
  const id = url.split("/").filter(Boolean).pop() ?? "";
  if (!/^\d+$/.test(id)) {
    throw new Error(`No numeric post id in address: ${url}`);
  }
}
if (new Set(data.posts).size !== data.posts.length) {
  throw new Error("POSTS.json names the same post twice");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw, "utf8");
