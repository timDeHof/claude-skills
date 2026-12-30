# Install and update

[Back to the README](../README.md)

## With the installer

Needs Node.js 22.22.2 or later in 22.x, 24.15.0 or later in 24.x, or 26 and up.

```bash
npx github:timDeHof/claude-skills list                              # see what is here
npx github:timDeHof/claude-skills install                           # pick from a list
npx github:timDeHof/claude-skills install session-handoff           # one skill, every project
npx github:timDeHof/claude-skills install session-handoff --project # one skill, this project
npx github:timDeHof/claude-skills install --all                     # every skill
npx github:timDeHof/claude-skills remove session-handoff            # remove a skill
```

With pnpm, use `pnpm dlx` in place of `npx`. pnpm reuses a downloaded copy for a day, so you can get an older version. To get the latest one, turn that off:

```bash
pnpm --config.dlx-cache-max-age=0 dlx github:timDeHof/claude-skills install
```

`list` shows which skills you have installed, and whether each one is up to date or different from this library. Different can mean that there is an update, or that you edited your copy.

`install` skips a skill you already have. To update it, add `--force`, or select it in the picker. Both replace the whole folder, including your own edits.

## With the `skills` installer

The open source [`skills`](https://github.com/vercel-labs/skills) installer also works, and supports other agents:

```bash
npx skills add timDeHof/claude-skills
```

## By hand

```bash
git clone https://github.com/timDeHof/claude-skills.git
mkdir -p ~/.claude/skills
cp -r claude-skills/skills/session-handoff ~/.claude/skills/
```

## Where Claude Code looks

- `~/.claude/skills/<name>/SKILL.md`: every project
- `<project>/.claude/skills/<name>/SKILL.md`: that project only

See [Extend Claude with skills](https://code.claude.com/docs/en/skills).
