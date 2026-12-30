import { lstatSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const libraryDir = fileURLToPath(new URL("../skills/", import.meta.url));

export const installDir = (project) => join(project ? process.cwd() : homedir(), ".claude", "skills");

// lstat, so a broken link still counts as present
export const present = (path) => lstatSync(path, { throwIfNoEntry: false }) !== undefined;
