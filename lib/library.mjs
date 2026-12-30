import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const libraryDir = fileURLToPath(new URL("../skills/", import.meta.url));

function parseSkill(text) {
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)?.[1] ?? "";
  return {
    name: frontmatter.match(/^name: *(.+?) *$/m)?.[1],
    // shortcut: reads plain and block descriptions only, use a YAML parser if a skill needs more
    description: frontmatter
      .match(/^description:(.*(?:\r?\n[ \t]+.*)*)/m)?.[1]
      .replace(/^ *[>|][+-]?/, "")
      .replace(/\s+/g, " ")
      .trim(),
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
