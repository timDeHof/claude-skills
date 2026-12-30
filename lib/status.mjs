import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { present } from "./paths.mjs";

// Finder adds .DS_Store to folders it opens, so it is not a change
const files = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory() && entry.name !== ".DS_Store")
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
    .sort();

function same(a, b) {
  const names = files(a);
  if (names.join("\n") !== files(b).join("\n")) return false;
  return names.every((name) => readFileSync(join(a, name)).equals(readFileSync(join(b, name))));
}

// undefined when the skill is not installed
export function status(skill, target) {
  const installed = join(target, skill.folder);
  if (!present(installed)) return undefined;
  try {
    if (same(skill.dir, installed)) return "up to date";
  } catch {
    // a broken link or an unreadable file is not a working copy
  }
  return "different from this library";
}
