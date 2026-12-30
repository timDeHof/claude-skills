#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import kleur from "kleur";
import { install } from "../lib/install.mjs";
import { list } from "../lib/list.mjs";
import { installDir } from "../lib/paths.mjs";
import { pick } from "../lib/pick.mjs";
import { remove } from "../lib/remove.mjs";
import { librarySkills } from "../lib/skills.mjs";

const help = `Usage: timdehof-skills <command> [options]

Commands:
  list                 show the skills in this library
  install              pick skills from a list
  install <name>...    install these skills
  install --all        install every skill in this library
  remove <name>...     remove these skills

Options:
  -p, --project        use ./.claude/skills (default: ~/.claude/skills)
  -f, --force          replace skills that are already installed
  -h, --help           show this help
  -v, --version        show the version`
  .replace(/^\w+:/gm, (heading) => kleur.bold(heading))
  .replace(/^ {2}\S.*?(?= {2})/gm, (command) => kleur.cyan(command));

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      all: { type: "boolean" },
      project: { type: "boolean", short: "p" },
      force: { type: "boolean", short: "f" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
  if (values.version) {
    const packageJson = readFileSync(new URL("../package.json", import.meta.url), "utf8");
    return console.log(JSON.parse(packageJson).version);
  }
  const [command, ...names] = positionals;
  if (values.help || !command) return console.log(help);

  const library = librarySkills();
  const target = installDir(values.project);
  const unknown = names.filter((name) => !library.some((skill) => skill.folder === name));
  if (unknown.length) throw new Error(`Not in this library: ${unknown.join(", ")}`);
  const named = library.filter((skill) => names.includes(skill.folder));

  switch (command) {
    case "list":
      if (named.length || values.all || values.force) throw new Error("list takes no skill names, --all or --force.");
      list(library, target);
      break;
    case "install":
      if (values.all && named.length) throw new Error("Name the skills to install, or use --all, not both.");
      if (values.all) install(library, target, values.force);
      else if (named.length) install(named, target, values.force);
      else install(await pick(library, target), target, true);
      break;
    case "remove":
      if (values.all || !named.length) throw new Error("Name the skills to remove.");
      if (values.force) throw new Error("remove does not take --force.");
      remove(named, target);
      break;
    default:
      throw new Error(`Unknown command: ${command}. Use --help to see the commands.`);
  }
}

main().catch((error) => {
  const message = error.name === "ExitPromptError" ? "Cancelled." : error.message;
  // kleur checks only stdout, so stderr needs its own check
  console.error(process.stderr.isTTY ? kleur.red(message) : message);
  process.exitCode = 1;
});
