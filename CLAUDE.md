# Working in this repo

A library of Claude Code skills. Each one is `skills/<name>/SKILL.md`, plus optional `references/`, `scripts/` and `assets/` folders beside it.

```bash
npm ci                      # once, installs the picker
npm test                    # run before reporting a change done
node bin/cli.mjs list       # what the installer finds
```

There is no build step. The only dependency is `@inquirer/checkbox`, for the picker in `install`.

`bin/cli.mjs` is the installer and `lib/library.mjs` reads the skills. When you try the installer, set `HOME` to a temporary folder so it does not touch your own `~/.claude/skills`.

## Rules for skills

1. Start from `_template/SKILL.template.md`. It lives outside `skills/` so it is never installed.
2. `name` equals the folder name. `description` is at most 1024 characters, written as a `>-` block when it wraps.
3. The description says what the skill produces and when to use it, with the phrases a user would say. Claude reads only the description when it decides whether to load the skill.
4. The body holds what a capable model could not know or would get wrong: commands, formats, conventions, approval gates. Move long reference material to `references/`.
5. A skill works on its own. It may mention another skill only if that skill is in this repo.
6. This repo is public. Keep out credentials, personal data, private paths, and client, host or ticket names, in examples and commit messages too.
7. Adding, renaming or removing a skill updates its row in `README.md` in the same change.
