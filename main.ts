// Entry point for the make.fun bounty "Boost make.fun's newest posts on X".
//
// The entry itself is the four X posts named in POSTS.json: quote posts from
// one public account, each answering a different recent @makefunai post, each
// carrying make.fun in its own words and the entrant's play code. This
// program has exactly one job — copy POSTS.json into the output directory,
// where the house reads it and then reads the posts (and their public
// counts) from X itself.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Fail loudly rather than hand in a file the gate cannot read: POSTS.json
// must be an object whose posts list holds 1 to 4 distinct X post addresses,
// all from the same account.
const data = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};
const posts = Array.isArray(data.posts) ? data.posts : [];
const pattern = /^https:\/\/(x|twitter)\.com\/([^/]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const item of posts) {
  const match = typeof item === "string" ? pattern.exec(item) : null;
  if (!match) {
    throw new Error(`POSTS.json names a post that is not an X post address: ${String(item)}`);
  }
  handles.add(match[2].toLowerCase());
  ids.add(match[3]);
}
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`POSTS.json must list 1 to 4 posts, found ${posts.length}`);
}
if (handles.size !== 1) {
  throw new Error("POSTS.json posts must all come from one X account");
}
if (ids.size !== posts.length) {
  throw new Error("POSTS.json lists the same post more than once");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, "POSTS.json"), join(outDir, "POSTS.json"));
console.log(`POSTS.json copied to ${join(outDir, "POSTS.json")}`);
console.log(`Handed in ${posts.length} post(s) from @${[...handles][0]}.`);
