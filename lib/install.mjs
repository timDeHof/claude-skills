import { cpSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import kleur from "kleur";
import { present } from "./paths.mjs";
import { status } from "./status.mjs";

function replaceSkill(skill, target) {
  const installed = join(target, skill.folder);
  mkdirSync(target, { recursive: true });
  const temp = mkdtempSync(join(target, ".installing-"));
  const next = join(temp, "next");
  const previous = join(temp, "previous");
  try {
    cpSync(skill.dir, next, { recursive: true });
    if (present(installed)) renameSync(installed, previous);
    try {
      renameSync(next, installed);
    } catch (error) {
      if (present(previous)) renameSync(previous, installed);
      throw error;
    }
  } finally {
    // if the restore failed too, the temp folder holds the only copy of the old skill
    if (present(installed) || !present(previous)) rmSync(temp, { recursive: true, force: true });
  }
}

export function install(skills, target, force) {
  if (!skills.length) console.log("Nothing selected.");
  for (const skill of skills) {
    const current = status(skill, target);
    if (current && !force) {
      const hint = current === "up to date" ? "" : ", use --force to replace it";
      console.log(`${kleur.yellow("skipped")} ${skill.folder}: ${current}${hint}`);
      continue;
    }
    replaceSkill(skill, target);
    console.log(`${current ? kleur.cyan("replaced") : kleur.green("installed")} ${skill.folder} in ${target}`);
  }
}
