---
name: session-handoff
description: >-
  Write a handoff document so another agent (or a future session) can pick up
  this work with zero context loss. Use this whenever the user says they're
  "handing off", "wrapping up", "running out of context", "continuing later",
  "passing this to another agent", wants a "handoff", "handoff doc", "handoff
  note", "session summary to continue from", "context dump", or "notes for the
  next agent" — and also proactively when a long or complex session is winding
  down and the thread would be expensive to reconstruct. Works for both coding
  sessions (repo state, branches, files changed, tests) and general work
  (research, writing, planning). Produces a single markdown document. Trigger
  even if the user doesn't say the exact word "handoff" but clearly wants the
  current state captured so someone or something else can continue.
---

# Session Handoff

## Purpose

A handoff document exists to do one job: let a fresh agent with **none of this
conversation's context** resume the work without redoing it or getting it wrong.
The reader is smart but blind — they can see the repo and the tools, but they
did not watch you work, do not know which approaches you already ruled out, and
cannot ask you follow-up questions. Everything they need to continue confidently
has to be on the page.

Write for that reader. The failure mode to avoid is a doc that reads well to
*you* (who remembers the session) but leaves the next agent guessing about what
"the fix" was, which file, or why you didn't just do the obvious thing.

## Before you write: ask where it goes

The handoff needs a home, and the right place depends on the work. Ask once,
briefly, unless the user already told you:

> "Where should I save the handoff — a file in the outputs folder, or somewhere
> in the repo like `docs/handoffs/`?"

Then write a single markdown file. Default filename:
`handoff-YYYY-MM-DD-<short-slug>.md` (e.g. `handoff-2026-08-16-auth-refactor.md`).
Use the real current date. If writing into a repo, prefer an existing handoffs
directory if one exists; otherwise `docs/handoffs/` is a reasonable default —
mention where you put it.

## Detect the session type first

Before filling in sections, decide what kind of work this was, because it
changes which details matter:

- **Coding / repo work** — there's a codebase, branch, commits, files changed,
  tests, a build. Include the engineering sections below.
- **General work** — research, writing, planning, analysis, ops. Skip the
  git/test scaffolding; focus on decisions, artifacts, and open threads.
- **Mixed** — take the sections that apply from each. Don't force empty
  engineering headers onto a research task or vice versa.

You usually know the type from the conversation. When genuinely unsure, glance
at whether there's a repo or code involved rather than asking.

## Gather real state — don't reconstruct from memory

The most valuable handoff is an *accurate* one, and memory drifts over a long
session. Before writing the engineering sections, actually check current state
rather than recalling it:

- `git status` and `git branch --show-current` — what's the working tree and
  branch really look like now?
- `git log --oneline -10` — what actually landed?
- `git diff --stat` (and `origin/<branch>` comparison if a remote matters) —
  what's changed vs. what's committed vs. what's pushed. These are different
  claims; don't conflate "I edited it" with "it's committed" with "it's pushed."

If you can't run these, say so in the doc and mark that state as unverified
rather than asserting it. A confidently wrong "it's all committed on `main`" is
worse than "I believe this is committed but couldn't verify — run `git status`."

## Document structure

Use this skeleton. Drop sections that don't apply; don't pad with empty ones.
Lead with the two things the next agent reads first: what the goal is and what
to do next.

```markdown
# Handoff: <concise title of the work>

**Date:** <YYYY-MM-DD> · **Session type:** <coding | general | mixed>
**Repo / project:** <name> · **Branch:** <branch> (coding only)

## Goal
<1–3 sentences: what we're ultimately trying to achieve, and why. The reader
should understand the point of the work, not just the next mechanical step.>

## Current status
<Where things stand right now. What's done, what works, what's in progress.
Be specific — "auth middleware written and passing unit tests, not yet wired
into the route handlers" beats "made progress on auth".>

## Next steps
<Ordered, concrete, immediately actionable. Each step should be something the
reader can start without asking a question. Point at specific files, functions,
commands. First item = the very next thing to do.>
1. ...
2. ...

## Key decisions
<What was decided and *why*. This is where you save the next agent from
relitigating settled questions. "Chose X over Y because Z" — include the
because. The reasoning is the valuable part.>

## Context & constraints
<Background the reader needs but wouldn't infer: gotchas, conventions to follow,
things that look wrong but are intentional, external dependencies, deadlines.>

## Dead ends / already tried
<Approaches attempted that didn't work, and why. This prevents the next agent
from burning time re-walking paths you already know are dead. Skip if none.>

## Files & changes  (coding)
<The files touched and what changed in each, at a level that orients the reader.
Note anything uncommitted or unpushed explicitly.>

## How to verify current state  (important)
<Exact commands or checks the reader can run to confirm the doc is accurate
before building on it. E.g. `pnpm test auth`, "open the app and log in — you
should see X", "check that migration 0042 has run". Memory drifts and code
moves; give them a way to trust-but-verify rather than taking your word.>

## Open questions
<Unresolved decisions, things blocked on someone else, ambiguities the next
agent (or a human) needs to settle. Name the owner/blocker where known. Skip
if none.>

## Reference
<Links, ticket/PR/issue numbers, relevant doc paths, key file paths.>
```

## What separates a good handoff from a mediocre one

**Specificity over summary.** "Fixed the bug" tells the reader nothing. "Fixed
the off-by-one in `parsePage()` at `src/pdf/parse.ts:88` — it was slicing
`pages[1:]` instead of `pages[0:]`" lets them verify and build on it. Whenever
you write a vague noun ("the fix", "the issue", "the config"), stop and name the
actual thing.

**Verifiable, separated state claims.** "Done," "committed," and "pushed/live"
are three different states. A handoff that blurs them sends the next agent to
look for work that isn't where they expect. Say which is true, and give them the
command to check.

**The "why" behind decisions and dead ends.** Anyone can list what happened. The
expensive-to-reconstruct knowledge is *why this path and not that one* — the
constraint you discovered, the approach that looked good but broke. That's what
stops the next agent from undoing your work or repeating your mistakes.

**Ordered, actionable next steps.** The single highest-value part of the doc.
The reader should be able to read step 1 and immediately start typing, no
interpretation required. If a step needs a decision first, say so and put it in
Open questions.

**Ruthless about what to include.** Long isn't the goal — *complete* is. Cut
anything the reader could trivially rederive; keep anything that took this
session to learn. A tight two pages that captures the hard-won context beats
ten pages of narrated play-by-play.

## After writing

Save the file where the user asked, then present it (via the file-sharing tool
if available) with a one-line summary of what it covers and where it lives.
Offer to adjust scope if they want it shorter, longer, or refocused.
