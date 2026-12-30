import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../bin/cli.mjs", import.meta.url));
const source = readFileSync(new URL("../skills/session-handoff/SKILL.md", import.meta.url), "utf8");
let home, project, installed;

// node --test sets FORCE_COLOR when it runs in a terminal
const env = (color = "0") => ({ ...process.env, HOME: home, USERPROFILE: home, FORCE_COLOR: color });
const run = (...args) =>
  spawnSync(process.execPath, [cli, ...args], { cwd: project, env: env(), encoding: "utf8" });

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "skills-home-"));
  project = mkdtempSync(join(tmpdir(), "skills-project-"));
  installed = join(home, ".claude", "skills", "session-handoff");
});
afterEach(() => {
  rmSync(home, { recursive: true });
  rmSync(project, { recursive: true });
});

test("list shows each skill with the first sentence of its description", () => {
  assert.match(run("list").stdout, /^session-handoff$/m);
  assert.match(run("list").stdout, /^  Write a handoff document .* zero context loss\.$/m);
});

test("list has color in a terminal and none in a pipe", () => {
  const list = (color) => spawnSync(process.execPath, [cli, "list"], { env: env(color), encoding: "utf8" });
  assert.ok(list("1").stdout.includes("\x1b[1msession-handoff\x1b["));
  assert.ok(!list("0").stdout.includes("\x1b"));
});

test("install copies the skill and leaves nothing else behind", () => {
  assert.equal(run("install", "session-handoff").status, 0);
  assert.equal(readFileSync(join(installed, "SKILL.md"), "utf8"), source);
  assert.deepEqual(readdirSync(join(home, ".claude", "skills")), ["session-handoff"]);
});

test("--project installs into the current folder only", () => {
  run("install", "--all", "--project");
  assert.ok(existsSync(join(project, ".claude", "skills", "session-handoff", "SKILL.md")));
  assert.ok(!existsSync(installed));
});

test("an installed skill is replaced only with --force", () => {
  mkdirSync(installed, { recursive: true });
  writeFileSync(join(installed, "SKILL.md"), "my edit");
  assert.match(run("install", "session-handoff").stdout, /skipped/);
  assert.equal(readFileSync(join(installed, "SKILL.md"), "utf8"), "my edit");
  run("install", "session-handoff", "--force");
  assert.equal(readFileSync(join(installed, "SKILL.md"), "utf8"), source);
});

test("install and list say whether an installed skill matches the library", () => {
  const says = (text) => {
    assert.ok(run("install", "session-handoff").stdout.includes(`skipped session-handoff: ${text}`));
    assert.ok(run("list").stdout.includes(`session-handoff (installed, ${text})\n`));
  };
  run("install", "session-handoff");
  says("up to date");
  writeFileSync(join(installed, ".DS_Store"), "");
  says("up to date");
  writeFileSync(join(installed, "extra.md"), "");
  says("different from this library");
  rmSync(join(installed, "extra.md"));
  writeFileSync(join(installed, "SKILL.md"), "my edit");
  says("different from this library");
  rmSync(join(installed, "SKILL.md"));
  says("different from this library");
});

test("a broken link counts as different", () => {
  mkdirSync(join(home, ".claude", "skills"), { recursive: true });
  symlinkSync(join(home, "missing"), installed, "junction");
  assert.match(run("list").stdout, /^session-handoff \(installed, different from this library\)$/m);
});

test("replacing or removing a linked skill leaves the linked files alone", () => {
  const original = join(project, "original");
  mkdirSync(original);
  writeFileSync(join(original, "SKILL.md"), "original");
  mkdirSync(join(home, ".claude", "skills"), { recursive: true });
  symlinkSync(original, installed, "junction");
  run("install", "session-handoff", "--force");
  assert.ok(!lstatSync(installed).isSymbolicLink());
  assert.equal(readFileSync(join(original, "SKILL.md"), "utf8"), "original");

  rmSync(installed, { recursive: true });
  symlinkSync(original, installed, "junction");
  run("remove", "session-handoff");
  assert.ok(!existsSync(installed));
  assert.equal(readFileSync(join(original, "SKILL.md"), "utf8"), "original");
});

// Windows and root ignore the unreadable file
const canRead = process.platform === "win32" || process.getuid() === 0;
test("a failed copy keeps the old skill and leaves nothing else behind", { skip: canRead }, () => {
  const broken = join(project, "package");
  for (const folder of ["bin", "lib", "skills"]) {
    cpSync(new URL(`../${folder}`, import.meta.url), join(broken, folder), { recursive: true });
  }
  symlinkSync(fileURLToPath(new URL("../node_modules", import.meta.url)), join(broken, "node_modules"), "junction");
  const unreadable = join(broken, "skills", "session-handoff", "unreadable");
  writeFileSync(unreadable, "");
  chmodSync(unreadable, 0);
  mkdirSync(installed, { recursive: true });
  writeFileSync(join(installed, "SKILL.md"), "my edit");
  const result = spawnSync(
    process.execPath,
    [join(broken, "bin", "cli.mjs"), "install", "session-handoff", "--force"],
    { env: env(), encoding: "utf8" },
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /EACCES/);
  assert.equal(readFileSync(join(installed, "SKILL.md"), "utf8"), "my edit");
  assert.deepEqual(readdirSync(join(home, ".claude", "skills")), ["session-handoff"]);
});

test("remove --all is refused", () => {
  run("install", "session-handoff");
  assert.equal(run("remove", "--all").status, 1);
  assert.ok(existsSync(installed));
});

test("remove refuses names from outside the library", () => {
  const other = join(home, ".claude", "skills", "other");
  mkdirSync(other, { recursive: true });
  for (const name of ["other", "../skills"]) assert.equal(run("remove", name).status, 1);
  assert.ok(existsSync(other));
});

test("a wrong name installs nothing and fails", () => {
  assert.equal(run("install", "session-handoff", "nope").status, 1);
  assert.ok(!existsSync(installed));
});

test("install without names fails when there is no terminal", () => {
  const result = run("install");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /--all/);
});

test("arguments that would do nothing are refused", () => {
  run("install", "session-handoff");
  for (const args of [
    ["list", "session-handoff"],
    ["list", "--all"],
    ["list", "--force"],
    ["install", "daily-checkin", "--all"],
    ["remove", "session-handoff", "--force"],
  ]) {
    const result = run(...args);
    assert.equal(result.status, 1, args.join(" "));
    assert.notEqual(result.stderr, "");
  }
  assert.deepEqual(readdirSync(join(home, ".claude", "skills")), ["session-handoff"]);
});

test("--version prints the package version", () => {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  for (const flag of ["--version", "-v"]) assert.equal(run(flag).stdout, `${version}\n`);
});
