---
name: daily-checkin
description: >-
  Generate a daily check-in for work done in the current GitHub repository or
  project the day before, formatted as the four P's — Progress, Plan, Problems,
  Partnership. Use when the user asks for a "daily check-in", a standup-style
  update, "what did I do yesterday", or a summary of their recent GitHub
  activity (commits, PRs, issues, reviews, project-board moves). Runs against
  the repo the user is currently in, scoped to their own GitHub account.
---

# Daily Check-in (four P's)

Produce a concise daily check-in for the current user's work in **this**
repository, covering the previous day. Treat the repository and GitHub as the
source of truth — read actual commits, PRs, issues, reviews, and project-board
state, not labels or memory.

## Arguments (optional)

The invocation may include a date or range; otherwise use the default window.

- `daily-checkin` → previous calendar day. **If today is Monday, cover the
  previous Friday–Sunday** so nothing is missed over the weekend.
- `daily-checkin 2026-08-05` → that single day.
- `daily-checkin 2026-08-01..2026-08-05` → an explicit range.
- `daily-checkin week` → the last 7 days.

## Step 1 — Establish context

Run these and capture the values:

```bash
me=$(gh api user --jq .login)
repo=$(gh repo view --json nameWithOwner -q .nameWithOwner)
# The date N days ago: macOS syntax first, then GNU/Linux
ago() { date -v-"$1"d +%F 2>/dev/null || date -d "$1 days ago" +%F; }
# Yesterday, or Friday to Sunday if today is Monday
start=$(ago 1); end=$(ago 1)
[ "$(date +%u)" = "1" ] && start=$(ago 3)
day="$start..$end"; [ "$start" = "$end" ] && day=$end
# A local time as UTC: macOS syntax first, then GNU/Linux
utc() {
  s=$(date -j -f '%Y-%m-%d %H:%M:%S' "$1" +%s 2>/dev/null || date -d "$1" +%s)
  date -u -r "$s" +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d "@$s" +%Y-%m-%dT%H:%M:%SZ
}
range="$(utc "$start 00:00:00")..$(utc "$end 23:59:59")"
```

If the invocation gave a date or range, set `start` and `end` to it before the
`day=` line (`week` is `start=$(ago 7)`). For one day, both are the same date.

Search GitHub with `$range`, never with `$day`. GitHub reads a bare date as a UTC
day, so evening work in the Americas would count as the next day. `$range` holds
the UTC bounds of the days in this computer's time zone. `$day` is only for the
title and the filename.

## Step 2 — Gather activity (scoped to `$me`, within `$day`)

Prefer `gh search` and `gh api`; fall back to local `git log` for commit detail
since the working copy is right here.

```bash
# Progress
gh search prs   --repo "$repo" --author "$me" --merged-at "$range"  --json number,title,url,closedAt
gh search prs   --repo "$repo" --author "$me" --created "$range" --json number,title,url,state
gh search prs   --repo "$repo" --reviewed-by "$me" --updated "$range" --json number,title,url  # reviews given
gh search issues --repo "$repo" --author "$me" --created "$range" --json number,title,url
gh search issues --repo "$repo" --assignee "$me" --closed "$range" --json number,title,url
git log --author="$me" --since="$start 00:00" --until="$end 23:59:59" --oneline   # local + pushed commits

# Plan (current forward-looking state)
gh search prs    --repo "$repo" --author "$me"  --state open --json number,title,url,isDraft
gh search issues --repo "$repo" --assignee "$me" --state open --json number,title,url,labels

# Problems (inferred — verify before asserting)
gh search prs    --repo "$repo" --author "$me" --state open --review required --json number,title,url  # stuck on review
gh search issues --repo "$repo" --assignee "$me" --state open --label blocked --json number,title,url
# For each of your open PRs, failing checks are a likely blocker:
#   gh pr checks <number> --repo "$repo"
```

Project board (GitHub Projects v2), if the repo/org uses one — this needs a
token with `read:project`. If it errors, skip it and note that project data was
unavailable:

```bash
gh project list --owner "<org>"                     # find the project number
gh project item-list <number> --owner "<org>" --format json   # inspect card status / moves
```

Keep API calls light (GitHub search is rate-limited to ~30/min). De-duplicate
items that appear in more than one query.

## Step 3 — Map results to the four P's

- **Progress — What did you complete?** Merged PRs, closed issues, commits,
  reviews you submitted, cards moved to Done.
- **Plan — What's next?** Your open PRs (flag drafts), open issues assigned to
  you, the next items queued on the board.
- **Problems — Any blockers?** _Inferred._ Your open PRs with failing CI or
  stuck awaiting review; issues labeled `blocked`; anything explicitly flagged.
  Label this section as inferred and only list items you actually found.
- **Partnership — Do you have any need from the team?** _Inferred._ Your open
  PRs that need a reviewer (long-waiting / review-required); open questions or
  decisions on your issues where you're waiting on someone. Phrase as concrete
  asks ("need a review on #143 before the release cut").

## Step 4 — Output

Print this exact structure. Link every item as `[#123 Title](url)`. Use
`_None_` for empty sections — never invent activity. Keep it scannable.

```markdown
# Daily Check-in — <me>
**Project:** <repo> · **Covering:** <day> · **Generated:** <today>

## 🟢 Progress — What did you complete?
- ...

## 🔵 Plan — What's next?
- ...

## 🟠 Problems — Any blockers?  _(inferred)_
- ...

## 🟣 Partnership — Do you have any need from the team?  _(inferred)_
- ...
```

After printing, offer to (a) save it to `checkins/<day>.md`, (b) copy it to the
clipboard, or (c) post it as a comment on a tracking issue
(`gh issue comment <n> --body-file -`). Do not take any of these actions
unless asked.

## Notes

- Scope strictly to `$me`. To produce a team-wide check-in, drop the
  `--author`/`--assignee "$me"` filters and group results by author.
- Commit detail comes from local `git log` (captures unpushed/feature-branch
  work); PR/issue/review data comes from the API. Prefer PR/issue data when the
  same work appears in both.
- Problems and Partnership are heuristic. Present them as suggestions the user
  can edit, not as facts.
