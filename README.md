# webpage

Source of [franca-schmid.com](https://franca-schmid.com/), the website of Franca Schmid's
research group, in the GitHub organisation
[cerebral-flow-lab](https://github.com/cerebral-flow-lab). A static site built with
[Astro](https://astro.build/) and Tailwind CSS. A change reaches the site only through a
merged pull request.

Before working on it, read [AGENTS.md](AGENTS.md): rules, conventions and the definition
of done.

## Set up once

- Node 22.12 or newer (`.nvmrc`) and pnpm (`brew install pnpm`)
- `pnpm install`
- `git config core.hooksPath .githooks`, so the secret scan (gitleaks) runs before each commit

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
