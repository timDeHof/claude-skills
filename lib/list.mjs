import kleur from "kleur";

export function list(skills) {
  for (const skill of skills) console.log(`${kleur.bold(skill.folder)}\n  ${kleur.dim(skill.description)}`);
}
