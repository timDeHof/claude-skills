import assert from "node:assert/strict";
import { test } from "node:test";
import { librarySkills } from "../lib/skills.mjs";
import { wrap } from "../lib/wrap.mjs";

test("descriptions wrap between words, indented, within the terminal and 80 columns", () => {
  for (const { description } of librarySkills()) {
    for (const columns of [40, 80, 200]) {
      const lines = wrap(description, columns).split("\n");
      assert.ok(lines.every((line) => /^ {2}\S/.test(line) && line.length <= Math.min(columns, 80)));
      assert.equal(lines.map((line) => line.trim()).join(" "), description);
    }
  }
});

test("a word longer than the line keeps all its letters", () => {
  assert.equal(wrap("a incomprehensible b", 10).replace(/\s/g, ""), "aincomprehensibleb");
});

test("text stays on one line when there is no terminal", () => {
  assert.equal(wrap("one two ".repeat(40).trim(), undefined).includes("\n"), false);
});
