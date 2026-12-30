import kleur from "kleur";
import { status } from "./status.mjs";
import { wrap } from "./wrap.mjs";

export function list(skills, target) {
  for (const skill of skills) {
    const current = status(skill, target);
    const color = current === "up to date" ? kleur.green : kleur.yellow;
    const label = current ? ` ${color(`(installed, ${current})`)}` : "";
    console.log(`${kleur.bold(skill.folder)}${label}\n${kleur.dim(wrap(skill.summary))}`);
  }
}
