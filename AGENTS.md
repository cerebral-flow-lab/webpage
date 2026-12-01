# AGENTS.md

How to work on this repository, for people and coding agents alike. Read it before the
first change.

## The project

The source of [franca-schmid.com](https://franca-schmid.com/), the website of Franca
Schmid's research group. It lives in the GitHub organisation
[cerebral-flow-lab](https://github.com/cerebral-flow-lab), repository
[cerebral-flow-lab/webpage](https://github.com/cerebral-flow-lab/webpage). The site is
static: Astro builds plain HTML, Tailwind styles it, GitHub Pages serves it. There is no
server, no database, no tracking and nothing loaded from other servers at runtime.

Until the move from WordPress.com is finished, the live address still serves the old
WordPress site. The new site must keep its page addresses: `/`, `/research/`, `/team/`,
`/publications/`, `/contact/`, `/cv/`, each with the slash at the end. Two pages are new: `/imprint/` and `/privacy/`, linked from the footer; their text
needs the owner's approval before the switch.

## Rules that matter most

- **The repository is public.** Push only what may be public the moment it is pushed,
  also on a branch. Old commits stay readable, so a photo or name removed later can
  still be found.
- **Never commit to `main`.** Work on a branch and open a pull request; a merge to `main`
  is what publishes.
- **No secrets, ever.** The site needs none. The git hooks run gitleaks and
  detect-secrets before each commit and push; CI scans the full history.
- **Images only from the site.** The WordPress backup outside this repository holds the
  old export and the whole media library. Only images that a page shows may be copied
  into the repository.
- **Text stays as written.** Content is the owner's. Fix a typo only when the owner
  confirms it, and record the change in `scripts/compare-allowlist.json` with the reason.
- **Write every file yourself.** Other websites and repositories may be read for ideas,
  but nothing is copied from them.

## Branches and commits

- Branch names: `feat/…`, `fix/…`, `content/…`, `chore/…`, `docs/…`.
- Commit subjects in the conventional form: `feat:`, `fix:`, `content:`, `style:`,
  `chore:`, `docs:`, `test:`, followed by a short imperative sentence.
- Keep formatting-only commits apart from changes of substance.
- Commits carry the author's identity only: no co-author lines for tools or agents.

## Set up

| Needs      | Version              | How                        |
| ---------- | -------------------- | -------------------------- |
| Node       | 22.12 or newer       | `.nvmrc`; `nvm install 22` |
| pnpm       | see `packageManager` | `brew install pnpm`        |
| pre-commit | recent               | `brew install pre-commit`  |

```sh
pnpm install
pnpm hooks                            # once per clone; installs the git hooks
pnpm verify                           # proves the setup works
```

New dependencies need a reason: each one adds to what a public site depends on.

## Commands

| Command            | What it does                                         |
| ------------------ | ---------------------------------------------------- |
| `pnpm dev`         | dev server at http://localhost:4321, reloads on save |
| `pnpm build`       | static build into `dist/`                            |
| `pnpm preview`     | serves `dist/` as Pages will                         |
| `pnpm test`        | unit tests (Vitest)                                  |
| `pnpm format`      | Prettier over all files                              |
| `pnpm verify`      | the full gate, see below                             |
| `pnpm hooks`       | installs the git hooks, once per clone               |
| `pnpm check:hooks` | runs the git hooks over every file, as CI does       |

## How the code is organised

- `src/pages/`: one file per page; the address follows the file name.
- `src/content/`: the content as data. Research topics and team members are Markdown
  files with their image beside them; former members and publications are YAML lists.
  `src/content.config.ts` holds the schemas, so a missing field fails the build.
- `src/data/`: site title, menu, contact details and profile links.
- `src/components/`, `src/layouts/`: header, footer, icons and the page frame.
- `src/lib/`: small helpers with unit tests beside them.
- `scripts/`: the link check, the comparison with the live site and the check of the
  published pages after a deployment.
- `.pre-commit-config.yaml`, `scripts/git-hooks/`: the git hooks, taken from the
  starting set in ps-ops. Before a commit: secrets, credential files, home paths, file
  hygiene, no commit on `main`. On the message: no AI attribution, no emoji. Before a
  push: gitleaks over the unpushed commits, and no push to `main`.
- `.github/workflows/`: `verify.yml` runs `pnpm verify`, the git hooks over every file
  and gitleaks over the full history on pull requests; `pr-description.yml` refuses AI
  attribution in a pull request description; `deploy.yml`
  publishes `main` on GitHub Pages. Until the domain switch it builds a preview under
  `/webpage/` with `SITE_BASE` and `SITE_PREVIEW`, which adds `noindex` to every page.

Conventions in the code:

- Internal links go through `url()` from `src/lib/url.ts`, so the base path of a preview
  is one setting in `astro.config.mjs`.
- External links open in a new tab: `externalAttrs()` in components, a rehype plugin for
  Markdown. The link check fails on any that does not.
- Where text is put together from parts (team lines, publications), the parts sit in one
  expression, so Astro adds no stray spaces.
- Colours and fonts are defined once in `src/styles/global.css`.

## Definition of done

`pnpm verify` and `pnpm check:hooks` pass. `pnpm verify` runs, in order: type check, unit tests, Prettier check, build,
link check (no broken internal link, no WordPress address, external links in a new tab)
and the word-by-word comparison with the live site. Without network, set
`COMPARE_LIVE=skip`.

Then, by hand:

- Every changed page looked at in the browser, at desktop and at phone width, with no
  sideways scrolling.
- New helpers have tests.
- `README.md` and this file still describe the repository.
- Dev servers started for the work are stopped.
