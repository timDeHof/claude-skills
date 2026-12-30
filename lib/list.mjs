import kleur from "kleur";
import { wrap } from "./wrap.mjs";

export function list(skills) {
  for (const skill of skills) console.log(`${kleur.bold(skill.folder)}\n${kleur.dim(wrap(skill.summary))}`);
}
