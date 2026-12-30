import { rmSync } from "node:fs";
import { join } from "node:path";
import kleur from "kleur";
import { present } from "./paths.mjs";

export function remove(skills, target) {
  for (const { folder } of skills) {
    const installed = join(target, folder);
    if (!present(installed)) {
      console.log(`${folder} is ${kleur.yellow("not installed")} in ${target}`);
      continue;
    }
    rmSync(installed, { recursive: true });
    console.log(`${kleur.green("removed")} ${folder} from ${target}`);
  }
}
