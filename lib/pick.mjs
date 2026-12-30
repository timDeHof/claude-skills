import kleur from "kleur";
import { status } from "./status.mjs";
import { wrap } from "./wrap.mjs";

export async function pick(library, target) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("The picker needs a terminal. Name the skills to install, or use --all.");
  }
  const { default: checkbox } = await import("@inquirer/checkbox");
  return checkbox({
    message: `Install in ${target}`,
    choices: library.map((skill) => {
      const current = status(skill, target);
      const label = current ? ` ${kleur.yellow(`(${current}, selecting it replaces it)`)}` : "";
      return {
        value: skill,
        name: skill.folder + label,
        short: skill.folder,
        description: wrap(skill.summary),
      };
    }),
  });
}
