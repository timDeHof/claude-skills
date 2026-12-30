import { cpSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import kleur from "kleur";
import { present } from "./paths.mjs";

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
    const exists = present(join(target, skill.folder));
    if (exists && !force) {
      console.log(`${kleur.yellow("skipped")} ${skill.folder}: already installed, use --force to replace it`);
      continue;
    }
    replaceSkill(skill, target);
    console.log(`${exists ? kleur.cyan("replaced") : kleur.green("installed")} ${skill.folder} in ${target}`);
  }
}
