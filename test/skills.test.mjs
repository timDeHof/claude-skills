import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { librarySkills } from "../lib/library.mjs";

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const skills = librarySkills();

test("the library has skills", () => assert.ok(skills.length > 0));

for (const { folder, name, description } of skills) {
  test(folder, () => {
    assert.equal(name, folder, "name must equal the folder name");
    assert.ok(description, "description is required");
    assert.ok(description.length <= 1024, `description is ${description.length} characters, the limit is 1024`);
    assert.ok(readme.includes(`(./skills/${folder}/SKILL.md)`), "README.md needs a row for this skill");
  });
}

test("every skill the README links to exists", () => {
  for (const [, folder] of readme.matchAll(/\(\.\/skills\/([^/)]+)\/SKILL\.md\)/g)) {
    assert.ok(skills.some((skill) => skill.folder === folder), `README.md links to a missing skill: ${folder}`);
  }
});
