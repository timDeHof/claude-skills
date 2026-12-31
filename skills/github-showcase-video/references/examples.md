# Example videos

Take the ideas, not the designs, names or text. Pick the one or two that fit the
repo.

## What the good ones share

- **Something stays while the rest changes.** A header, a window or a shape carries
  over from one scene to the next, so the video does not feel like slides.
- **The project does its job on screen.** A command runs, output arrives, a number
  counts up. That says more than a list of features.
- **Few words, set large.** Most scenes have one line of 2 to 5 words beside the
  thing it describes.
- **The end is plain:** the name and the link, held still.

## Examples

| Video | Length | Use it for | What to copy |
|---|---|---|---|
| [Selfcut demo](https://github.com/amirgholizad/selfcut/blob/HEAD/docs/demo.mp4) | 25 s | CLIs and developer tools | A terminal window fills in line by line under one short headline. Later, code on the left produces its result on the right. The last scene is the logo and the repo link. |
| [Tessel launch film](https://github.com/Leonxlnx/claude-launchvideo/blob/HEAD/video/tessel-launch.mp4) | 33 s | Apps with a screen to show | One red dot appears in scene after scene and ends up in the logo. White, black and that one red are the whole palette. The product is fictional, so copy only the direction. |
| [Stargazer](https://user-images.githubusercontent.com/1911623/121809549-93342a80-cc33-11eb-88ff-e45f8b6dace4.mp4) | 8 s | Repos with a star milestone | It looks like GitHub itself. The repo name and star button stay at the top while the count goes up. |
| [GitHub stars video](https://github.com/scastiel/github-stars-video/blob/HEAD/public/example.mp4) | 4 s | The Numbers scene | One large number counts up, then holds still long enough to read. |

To look at one, save eight frames from it. Run this in the Remotion project, and
delete `example.mp4` and the frames afterwards:

```bash
curl -sL -o example.mp4 https://raw.githubusercontent.com/amirgholizad/selfcut/HEAD/docs/demo.mp4
d=$(npx remotion ffprobe -v error -show_entries format=duration -of csv=p=0 example.mp4)
for i in 1 3 5 7 9 11 13 15; do
  npx remotion ffmpeg -y -v error -ss "$(echo "$d*$i/16" | bc -l)" -i example.mp4 -frames:v 1 "frame-$i.png"
done
```

## Code to read

- [Remotion's Code Hike template](https://github.com/remotion-dev/remotion/tree/main/packages/template-code-hike)
  turns one code snippet into the next, token by token. Use it when the repo's story
  is "this long code becomes this short code".
- [Remotion's Stargazer template](https://github.com/remotion-dev/remotion/tree/main/packages/template-stargazer)
  makes videos like the Stargazer one. It needs a token from someone who can manage
  the repo, and it shows real people's names and photos, so ask first.
- [`repo-launch-video`](https://github.com/iart-ai/motion-skills/blob/master/skills/repo-launch-video/SKILL.md)
  is another skill for this job. Its section on directing one continuous stage has
  more detail than this file.
