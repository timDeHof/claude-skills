# claude-skills

Skills I wrote for [Claude](https://claude.com) and [Claude Code](https://code.claude.com/docs). Each top-level folder is one skill.

## Skills

| Skill | What it does |
|---|---|
| [`session-handoff`](session-handoff) | Writes a handoff document so another agent, or a later session, can pick up the work without the conversation. It checks the real Git state before it writes, and keeps "done", "committed" and "pushed" as separate claims. |

## Install

In Claude Code, copy a skill's folder into your skills directory:

```bash
git clone https://github.com/timDeHof/claude-skills.git
cp -r claude-skills/session-handoff ~/.claude/skills/
```

Use `.claude/skills/` inside a project to install it for that project only. See [Extend Claude with skills](https://code.claude.com/docs/en/skills) for how Claude finds and loads skills.

## Use

Ask for a handoff in your own words, for example "write a handoff for the next session". The skill asks where to save the file, then writes one Markdown document with the goal, the current status, the next steps, the decisions made and how to verify the state.

## License

[MIT](LICENSE)
