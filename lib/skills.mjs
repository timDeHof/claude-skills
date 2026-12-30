import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { libraryDir } from "./paths.mjs";

function parseSkill(text) {
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)?.[1] ?? "";
  // shortcut: reads plain and block descriptions only, use a YAML parser if a skill needs more
  const description = frontmatter
    .match(/^description:(.*(?:\r?\n[ \t]+.*)*)/m)?.[1]
    .replace(/^ *[>|][+-]?/, "")
    .replace(/\s+/g, " ")
    .trim();
  return {
    name: frontmatter.match(/^name: *(.+?) *$/m)?.[1],
    description,
    // the first sentence: the rest tells Claude when to load the skill
    // shortcut: also stops at an abbreviation such as "e.g.", reword the skill if that happens
    summary: description?.match(/^.*?[.!?](?= |$)/)?.[0] ?? description,
  };
}

export function librarySkills() {
  return readdirSync(libraryDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const dir = join(libraryDir, entry.name);
      return { folder: entry.name, dir, ...parseSkill(readFileSync(join(dir, "SKILL.md"), "utf8")) };
    });
}
