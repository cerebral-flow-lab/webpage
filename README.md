# webpage

Source of [franca-schmid.com](https://franca-schmid.com/), the website of Franca Schmid's
research group, in the GitHub organisation
[cerebral-flow-lab](https://github.com/cerebral-flow-lab). A static site built with
[Astro](https://astro.build/) and Tailwind CSS. A change reaches the site only through a
merged pull request.

Before working on it, read [AGENTS.md](AGENTS.md): rules, conventions and the definition
of done.

## Look at the site on your own computer

For checking a change before it goes online. You only look, so you need no GitHub account
or developer tools beyond Node.js.

1. Install Node.js 22 or newer: the LTS installer from https://nodejs.org/.
2. Get the files: on https://github.com/cerebral-flow-lab/webpage, pick the branch to
   check in the branch menu at the top left, then **Code → Download ZIP**, and unpack the
   ZIP file.
3. Open a terminal in the unpacked folder. On macOS, right-click the folder in Finder and
   choose **Services → New Terminal at Folder**; if that entry is missing, open Terminal,
   type `cd` and a space, drag the folder into the window and press Return. On Windows,
   right-click the folder and choose **Open in Terminal**.
4. Run `npx --yes pnpm install` once. It downloads what the site needs into the folder.
5. Run `npx pnpm dev` and open http://localhost:4321 in the browser. The terminal must
   stay open while you look. Press Ctrl+C in it to stop.

To check a newer state, download the ZIP again and repeat steps 3 to 5.

## Set up once

- Node 22.12 or newer (`.nvmrc`) and pnpm (`brew install pnpm`)
- `pnpm install`
- pre-commit (`brew install pre-commit`), then `pnpm hooks`: the git hooks scan for secrets
  before each commit and push, check commit messages and refuse pushes to `main`

## Work on the site

| Command        | What it does                                                      |
| -------------- | ----------------------------------------------------------------- |
| `pnpm dev`     | serves the site at http://localhost:4321 and reloads on each save |
| `pnpm build`   | builds the site into `dist/`                                      |
| `pnpm preview` | serves `dist/` as it will be published                            |
| `pnpm format`  | formats all files with Prettier                                   |
| `pnpm verify`  | the full check; run it before every push                          |

`pnpm verify` runs the type check, the tests, the format check, the build, the link check
(no broken internal links, no WordPress addresses) and the text comparison with the live
site. Without network, run it with `COMPARE_LIVE=skip`. An intended difference to the live
text goes into `scripts/compare-allowlist.json`, with the reason.

## How a change goes online

Three GitHub Actions workflows in `.github/workflows/`:

- `verify.yml` runs `pnpm verify`, the git hooks over every file and gitleaks over the
  full history on every pull request.
- `pr-description.yml` refuses AI attribution in a pull request description.
- `deploy.yml` runs on every merge to `main`: it runs `pnpm verify`, publishes the build on
  GitHub Pages and then checks every published page with `scripts/check-deployed.mjs`.

Until the domain moves, the site is published as a preview at
https://cerebral-flow-lab.github.io/webpage/. The deploy workflow sets `SITE_BASE=/webpage/`
(the path the site lives under) and `SITE_PREVIEW=true` (a `noindex` tag on every page, so
search engines do not list the preview). To build the preview locally:
`SITE_BASE=/webpage/ SITE_PREVIEW=true pnpm build`.

## Where the content lives

| Page             | File                                                 | Typical change                                               |
| ---------------- | ---------------------------------------------------- | ------------------------------------------------------------ |
| Home             | `src/pages/index.astro`                              | intro text; image in `src/assets/home/`                      |
| Research         | `src/content/research/*.md`                          | one file per topic, its image beside it                      |
| Team             | `src/content/team/*.md`                              | one file per person, photo beside it                         |
| Former team      | `src/content/former.yaml`                            | move a person here when they leave                           |
| Publications     | `src/content/publications.yaml`                      | add a paper at the top of its year                           |
| Contact          | `src/data/contact.ts`                                | address, profile links, footer icons                         |
| CV               | `src/pages/cv.md`                                    | a `### period` line and the entry below it                   |
| Menu, footer     | `src/data/site.ts`                                   | menu items, footer line                                      |
| Imprint, Privacy | `src/pages/imprint.astro`, `src/pages/privacy.astro` | legal text; name and address come from `src/data/contact.ts` |
| Settings         | `astro.config.mjs`                                   | rarely changed                                               |

A missing or misspelled field in a content file fails the build with a message naming the
file, so a broken entry never reaches the site.

## Licence

All rights reserved, see [LICENSE](LICENSE). Icons: [Font Awesome Free](https://fontawesome.com),
licensed [CC BY 4.0](https://fontawesome.com/license/free).
