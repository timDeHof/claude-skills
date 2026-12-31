<h1 align="center">Claude Skills</h1>

<p align="center">
  <b>Skills I wrote for <a href="https://code.claude.com/docs">Claude Code</a>.</b><br>
  Small, plain Markdown, one command to install.
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#available-skills">Skills</a> ·
  <a href="#make-it-yours">Make it yours</a> ·
  <a href="./docs/INSTALL.md">Install options</a>
</p>

## Quick start

```bash
npx @timdehof/skills@latest install
```

Pick the skills you want. They are ready the next time you start Claude Code: ask for what you need in your own words, or type the name, such as `/session-handoff`.

Skills go to `~/.claude/skills`. Add `--project` to install in the current project only. For pnpm, updates, removal and other ways to install, see [Install and update](./docs/INSTALL.md).

## Available skills

| When you want to | Skill | What it does |
|---|---|---|
| **Work well with agents** | [`session-handoff`](./skills/session-handoff/SKILL.md) | Writes a handoff document so another agent, or a later session, can pick up the work without the conversation. It checks the real Git state before it writes, and keeps "done", "committed" and "pushed" as separate claims. Try "write a handoff for the next session". |
| **Report what you did** | [`daily-checkin`](./skills/daily-checkin/SKILL.md) | Turns your commits, PRs, issues and reviews in the current repo into a check-in: progress, plan, problems and what you need from the team. It covers the day before, or Friday to Sunday on a Monday. Needs the [GitHub CLI](https://cli.github.com). Try "write my daily check-in". |
| **Show off a project** | [`github-showcase-video`](./skills/github-showcase-video/SKILL.md) | Turns a GitHub repo into a 15 to 20 second MP4, using its real description, code and numbers. It looks at still frames before it renders, and leaves out numbers too small to impress. Needs Node.js and the [GitHub CLI](https://cli.github.com). Try "make a video of my repo". |

## Make it yours

A skill is a Markdown file you can read and edit. To add one here, copy [`_template/SKILL.template.md`](./_template/SKILL.template.md) to `skills/<name>/SKILL.md` and follow the rules in [`CLAUDE.md`](./CLAUDE.md).

## License

[MIT](./LICENSE)
