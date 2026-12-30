import { join } from "node:path";
import kleur from "kleur";
import { present } from "./paths.mjs";
import { wrap } from "./wrap.mjs";

export async function pick(library, target) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("The picker needs a terminal. Name the skills to install, or use --all.");
  }
  const { default: checkbox } = await import("@inquirer/checkbox");
  return checkbox({
    message: `Install in ${target}`,
    choices: library.map((skill) => ({
      value: skill,
      name: present(join(target, skill.folder))
        ? `${skill.folder} ${kleur.yellow("(installed, selecting it replaces it)")}`
        : skill.folder,
      short: skill.folder,
      description: wrap(skill.summary),
    })),
  });
}
