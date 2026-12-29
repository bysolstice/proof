# Proof

`@bysolstice/proof` is the copy ruleset of every Solstice product: `COPY.md` states the rules, the Vale style in `vale/styles/Solstice` checks them, and the `proof` command in `src/` runs Vale over an app's message catalogs.

`CONTEXT.md` fixes the vocabulary and `docs/adr/` records the decisions. Where an ADR and this file disagree, stop and say so.

## Tooling

- `pnpm run check` is the gate. Work is done when it passes.
- `pnpm run check:fix` fixes lint and formatting. Format through it, never the formatter directly.
- JavaScript is pnpm only: `pnpm`, `pnpm exec`, `pnpm run`, never npm or npx.
- `pnpm run generate` writes `catalog.schema.json`, `formatjs-catalog.schema.json`, `vale/styles/config/views/Solstice.yml`, and the `scope:` lists of the case and ending rules from `src/element-types.ts`, then formats them through `check:fix`. After changing an element type, run it and commit the result, which CI checks is current. Never edit what it writes by hand.

### Scripts

- A script that only reads ends in `:check`, and one that writes ends in `:fix`: `static:check`, `check:fix`.
- `check` runs `static:check`, which is lint, format, types, and Vale over this repository's Markdown, and then `test`, which runs Vitest and then `vale test` over every rule. `check:fix` applies every lint and format fix.
- CI and `.agents/setup` run a task through its script, never through the commands behind it.
- Each CI job sets `timeout-minutes` to about three times its normal run, 5 minutes today, because without one a hung job runs for GitHub's six-hour default. A job that hits its cap gets a higher cap, never a longer timeout inside it.

## Rules

- Every rule in `vale/styles/Solstice` has a failing and a passing case in its `tests:` block, and one that the `[*.{md,mdx}]` section of `vale/.vale.ini` turns on has a Markdown pair as well. `COPY.md` cites each rule under the rule it checks. `tests/style.test.ts` fails when `COPY.md` leaves a rule out or cites a check that doesn't exist.
- A rule copied from another package keeps its authors' copyright notice in its header, and `THIRD-PARTY-NOTICES.md` lists it.
- A rule restates a source that isn't openly licensed, such as Purdue OWL, in its own words and cites the page.
- A rule from another Vale package is copied into `Solstice` only when we change it or can't install it. A package we take unchanged, such as alex, is listed under `Packages` in `vale/.vale.ini` and its rules are turned on there one by one (ADR 0001).
- A rule from another package that we change only by adding exceptions is extended in `Solstice` with `extends:` instead of copied, as `Solstice.Ablist` extends `alex.Ablist`. A rule we change in any other way is still copied (ADR 0001).
- alex is pinned by its release URL and SHA-256 digest in `vale/.vale.ini`, which Dependabot can't see. Update it by bumping both, from the digest `vale sync --plain-progress` prints for the new release.
- An app adds its own words, acronyms included, to its own Vale vocabulary, which layers with `vale/styles/config/vocabularies/Solstice`. That shared list holds only what every product uses.
- This repository lints every Markdown and MDX file it holds the way an app does: `.vale.ini` reads the package from `./vale`, and `.vale/config/vocabularies/Proof` holds the repository's own words. `IgnoredPaths` skips only what isn't the repository's own text: `node_modules`, the synced `.vale`, and the agents' `.amp`.

## Writing

- The repository's own prose follows `COPY.md`, its rules for docs included, and `static:check` lints it.

## Writing Code

- Before writing code, check whether Node or an installed package already provides it. Use that, and name it in the PR.
- Code carries no comments. A docblock holds only the annotations a tool reads, never a description. Test markers and a rule's source header are the exceptions.
- A name carries no article: `longerTypes`, never `theLongerTypes`.
- A file name is kebab-case: `src/element-types.ts`.

## Tests

### Writing a Test

- Tests live in `tests/`. `cli.test.ts` runs the command, and Vale on an app's Markdown, end to end, `style.test.ts` checks the style against `src/` and `COPY.md`, and each rule's own cases are in its `tests:` block for `vale test`.
- A test body is structured with bare `// Given`, `// When`, and `// Then` markers and no other prose. Where one statement does two steps, combine their markers: `// When / Then`.
- Terse beats thorough.

### What to Test

- Before writing a test, list the ways the behavior can fail, then write a test for the ones that matter one at a time.
- Take each expected value from the ticket, `COPY.md`, or the spec, never from running the code.
- Watch each new test fail by breaking the behavior it guards then restore it.
- Never edit an existing test to make a change pass. If a test is wrong, say so and change it in its own commit.
- A test runs the package's own code and Vale for real.
- A flaky test is a bug; fix its cause or delete it and write down why. Never add a retry, a sleep, or a longer timeout.

## Agent Skills

### Issue Tracker

Issues live in Linear, in the Solstice team (`S`), driven through the Linear MCP server. See `docs/agents/issue-tracker.md`.

### Domain Docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
