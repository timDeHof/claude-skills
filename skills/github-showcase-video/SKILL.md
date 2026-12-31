---
name: github-showcase-video
description: >-
  Make a 15 to 20 second MP4 that shows off a GitHub repository, built with
  Remotion from the repo's real data. Use when the user asks to "make a video of
  my repo", "make a GitHub showcase", "make a promo video for this project", or
  wants a short clip of a repo for LinkedIn, X, TikTok, Reels or a README. Not for
  screen recordings, tutorials or editing existing footage.
---

# GitHub Showcase Video

Turn one GitHub repository into a short silent video. Every word and number on
screen comes from the repo.

Needs Node.js, and the [GitHub CLI](https://cli.github.com) signed in.

## Step 1: Settle the brief

Take what the user already said, and use these defaults for the rest. Say which
ones you used, and ask only if you cannot tell which repo they mean.

- **Repo:** the current one, from `gh repo view --json nameWithOwner -q .nameWithOwner`.
- **Format:** vertical, 1080x1920. Use 1920x1080 for YouTube, X, a README or a
  presentation, and 1080x1080 for a feed post.
- **Length:** 15 to 20 seconds at 30 fps, so 450 to 600 frames.
- **Style:** dark background, one accent color, Inter for text and JetBrains Mono
  for code.

## Step 2: Create the project

Create it beside the repo, never inside it. `create-video` starts its own Git
repository.

```bash
npx create-video@latest --yes --blank <repo-name>-showcase
cd <repo-name>-showcase
npx remotion add @remotion/google-fonts
```

Load the fonts from `@remotion/google-fonts/Inter` and
`@remotion/google-fonts/JetBrainsMono`, so the video looks the same on every
computer.

If the folder exists, ask before you reuse or replace it. If the user has a
Remotion skill, use it for animation details. Otherwise read the page you need at
`https://www.remotion.dev/docs/<page>.md`.

## Step 3: Save the repo's data

Fetch once into a file and import that file. Do not fetch inside a component:
Remotion renders frames in several browser tabs, and each one would repeat the
request.

```bash
repo=<owner>/<name>
gh api graphql -F owner="${repo%/*}" -F name="${repo#*/}" -f query='
query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    nameWithOwner description url homepageUrl isPrivate stargazerCount forkCount
    primaryLanguage { name color }
    languages(first: 5, orderBy: {field: SIZE, direction: DESC}) {
      totalSize edges { size node { name color } }
    }
    repositoryTopics(first: 6) { nodes { topic { name } } }
    latestRelease { tagName }
    licenseInfo { spdxId }
  }
}' --jq .data.repository > src/repo.json
gh api "repos/$repo/readme" -H 'Accept: application/vnd.github.raw'
```

- **If `isPrivate` is true, stop and ask** before you put its code or description
  in a video.
- Read the README to learn what the project does and how people start using it. If
  it disagrees with `description`, use the README and tell the user.
- Choose the code to show: the install command and first use, or the clearest
  example. Use 1 to 8 lines of at most 36 characters, which is what fits at 1080
  wide. Copy each line exactly from the repo, and never pad it with made-up code.
  Check that it holds no keys, email addresses or private hosts.
- To show output, use output the README prints, or run the command yourself if it
  is safe: no keys, no deploys, and `HOME` set to a temporary folder if it writes
  there. You may leave out lines or cut the end of one, but do not reword it. Always
  cut paths and usernames.

## Step 4: Write the scenes

Read [`references/examples.md`](references/examples.md) first. The table below says
what to show, not how to split it into slides. Keep at least one element on screen
from one scene to the next, such as the repo name or the code window, by drawing it
outside the `<Series>`.

One component per scene in `src/scenes/`, placed one after another with
`<Series>` in `src/Composition.tsx`. Set the composition's `id` to `Showcase`,
and its size and length to the brief.

| Scene | Seconds | Shows |
|---|---|---|
| Title | 3 | Repo name, owner, and what it does in at most 12 words |
| Why | 4 | Two or three things it does, from the README or the repo's own files |
| Code | 5 | The snippet, one line appearing at a time |
| Numbers | 3 | Stars, forks, latest release |
| Built with | 2 | Language bar and topics |
| Link | 3 | `github.com/<owner>/<name>`, still for at least 2 seconds |

- **Leave out what is weak or missing.** Skip any number under 10, and `null`
  releases and topics. Drop Numbers if fewer than two are left. Drop Built with if
  there is one language and no topics. Split the freed time between Why and Code.
- **Do not invent anything:** no quotes, user counts, benchmarks or adjectives the
  README does not support.
- **Accent color:** `primaryLanguage.color`. It can be `null` or too dark to read
  on the background, so use `#58a6ff` then.
- **Text size at 1080 wide:** at least 40px for code and 48px for everything else.
  Keep 80px clear on every side. On vertical video keep 250px clear at the top and
  350px at the bottom, where apps put their own buttons.
- **First frame:** show the repo name from frame 0. Many players use that frame as
  the thumbnail, so it must not be blank.
- **Motion:** animate only from `useCurrentFrame()`, with `interpolate` or `spring`.
  CSS transitions and animations do not render correctly. Pass
  `extrapolateLeft: "clamp"` and `extrapolateRight: "clamp"` to `interpolate`.

## Step 5: Look before you render

Check the types, then save frame 0, one late frame from each scene, when all its text
is on screen, and one frame halfway through each change of scene. `--frame` counts
from the start of the video, not of the scene.

```bash
npm run lint
npx remotion still Showcase out/title.png --frame=75
```

The first run downloads a browser of about 150 MB.

Open every image and look at it. Fix text that is cut off, overlaps, is too small
or is hard to read, and compare each fact with `src/repo.json` and the README. A
render succeeds even when the text runs off the screen.

## Step 6: Render and check

```bash
npx remotion render Showcase out/showcase.mp4
npx remotion ffprobe -v error -show_entries stream=width,height,duration -of csv out/showcase.mp4
```

The size and length must match the brief.

## Output

Tell the user:

1. The full path of the MP4, with its dimensions and length.
2. The defaults you chose, and any scene you left out and why.
3. How to change it: `npm run dev` opens the preview.
4. That Remotion is free for individuals and teams of up to 3, and that larger
   companies need a [license](https://www.remotion.dev/docs/license).

Do not post or upload the video, or commit it to the repo, unless the user asks.
