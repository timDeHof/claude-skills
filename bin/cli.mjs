#!/usr/bin/env node
import { cpSync, lstatSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { librarySkills } from "../lib/library.mjs";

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
  -h, --help           show this help`;

// lstat, so a broken link still counts as present
const present = (path) => lstatSync(path, { throwIfNoEntry: false }) !== undefined;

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

function install(skills, target, force) {
  if (!skills.length) console.log("Nothing selected.");
  for (const skill of skills) {
    const exists = present(join(target, skill.folder));
    if (exists && !force) {
      console.log(`skipped ${skill.folder}: already installed, use --force to replace it`);
      continue;
    }
    replaceSkill(skill, target);
    console.log(`${exists ? "replaced" : "installed"} ${skill.folder} in ${target}`);
  }
}

function remove(skills, target) {
  for (const { folder } of skills) {
    const installed = join(target, folder);
    if (!present(installed)) {
      console.log(`${folder} is not installed in ${target}`);
      continue;
    }
    rmSync(installed, { recursive: true });
    console.log(`removed ${folder} from ${target}`);
  }
}

async function pick(library, target) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("The picker needs a terminal. Name the skills to install, or use --all.");
  }
  const { default: checkbox } = await import("@inquirer/checkbox");
  return checkbox({
    message: `Install in ${target}`,
    choices: library.map((skill) => ({
      value: skill,
      name: present(join(target, skill.folder))
        ? `${skill.folder} (installed, selecting it replaces it)`
        : skill.folder,
      short: skill.folder,
      description: skill.description,
    })),
  });
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      all: { type: "boolean" },
      project: { type: "boolean", short: "p" },
      force: { type: "boolean", short: "f" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [command, ...names] = positionals;
  if (values.help || !command) return console.log(help);

  const library = librarySkills();
  const target = join(values.project ? process.cwd() : homedir(), ".claude", "skills");
  const unknown = names.filter((name) => !library.some((skill) => skill.folder === name));
  if (unknown.length) throw new Error(`Not in this library: ${unknown.join(", ")}`);
  const named = library.filter((skill) => names.includes(skill.folder));

  switch (command) {
    case "list":
      for (const skill of library) console.log(`${skill.folder}\n  ${skill.description}`);
      break;
    case "install":
      if (values.all) install(library, target, values.force);
      else if (named.length) install(named, target, values.force);
      else install(await pick(library, target), target, true);
      break;
    case "remove":
      if (values.all || !named.length) throw new Error("Name the skills to remove.");
      remove(named, target);
      break;
    default:
      throw new Error(`Unknown command: ${command}. Use --help to see the commands.`);
  }
}

main().catch((error) => {
  console.error(error.name === "ExitPromptError" ? "Cancelled." : error.message);
  process.exitCode = 1;
});
