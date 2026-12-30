# Working in this repo

A library of Claude Code skills. Each one is `skills/<name>/SKILL.md`, plus optional `references/`, `scripts/` and `assets/` folders beside it.

```bash
npm ci                      # once, installs the picker
npm test                    # run before reporting a change done
node bin/cli.mjs list       # what the installer finds
```

There is no build step. The dependencies are `@inquirer/checkbox`, for the picker in `install`, and `kleur`, for colored output.

`bin/cli.mjs` reads the arguments and runs the command. `lib/` has one module per job: `skills.mjs` reads the library, `paths.mjs` finds the folders, `status.mjs` compares an installed skill with the library, `pick.mjs` shows the picker, `wrap.mjs` wraps descriptions, and `list.mjs`, `install.mjs` and `remove.mjs` do the work of each command. When you try the installer, set `HOME` to a temporary folder so it does not touch your own `~/.claude/skills`.

## Rules for skills

1. Start from `_template/SKILL.template.md`. It lives outside `skills/` so it is never installed.
2. `name` equals the folder name. `description` is at most 1024 characters, written as a `>-` block when it wraps.
3. The description says what the skill produces and when to use it, with the phrases a user would say. Claude reads only the description when it decides whether to load the skill. The installer shows only the first sentence, so make it say what the skill produces.
4. The body holds what a capable model could not know or would get wrong: commands, formats, conventions, approval gates. Move long reference material to `references/`.
5. A skill works on its own. It may mention another skill only if that skill is in this repo.
6. This repo is public. Keep out credentials, personal data, private paths, and client, host or ticket names, in examples and commit messages too.
7. Adding, renaming or removing a skill updates its row in `README.md` in the same change.

## Releasing

People get changes from npm, so a merge to `main` reaches them only after a release.

1. In the pull request, run `npm version patch --no-git-tag-version`.
2. After the merge, tag `main` with the same version: `git tag v0.1.2 && git push origin v0.1.2`.

The tag starts `.github/workflows/publish.yml`, which runs the tests and publishes to npm. npm trusts that file by name, so renaming it breaks publishing.
