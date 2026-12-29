---
status: accepted
date: 2026-12-27
decision-makers: Raven Pierce
consulted: Claude (AI assistant, design review session)
informed: none
---

# Shared Vale Package

## Context and Problem Statement

Solstice builds Summit, Orbit, and Hyphen, and agents write most of their interface copy. The rules for that copy lived in one app's `AGENTS.md` and in briefs, and nothing checked them, so case, punctuation, and wording drifted between screens and between apps.

Where do the rules live, and what enforces them?

## Decision Drivers

- No doubt left for a writer, person or agent, that a rule could settle.
- A rule that can be checked mechanically is checked in each app's gate, not left to review.
- One source for every Solstice product, versioned, so a new rule can't break an app's CI without warning.
- Rules that need judgment are written down next to the ones a tool checks.

## Considered Options

- Vale, with our own rules in a package
- Vale, with the Microsoft, Google, or community Apple packages
- textlint
- Harper or LanguageTool
- Vercel's `title` package for capitalization alone
- Written rules only, checked in review

How apps install it:

- An npm package that carries the style, the lint command, and Vale
- A release archive pinned by URL, with the lint command inside it

## Decision Outcome

Chosen options: "Vale, with our own rules in a package" and "an npm package." This public repository holds `COPY.md`, which states every rule and marks the ones no tool checks, and the npm package `@bysolstice/proof`. The package carries the Vale style `Solstice`, the command that lints catalogs (ADR 0002), and Vale itself through `@vale-cli/vale`. Each app installs it as a dev dependency, points `Packages` in its `.vale.ini` at the style inside `node_modules`, and lists `BasedOnStyles = Solstice`. The lint command runs `vale sync` when the package has changed, so the app never runs it. A rule changes here and reaches an app when the app updates the package.

The package installs every rule an app runs, and apps list no other style. A rule from another Vale package is copied into `Solstice`, with its source cited in the rule file, only when we change it or can't install it, as with the rules from Microcopy, Microsoft, and Google. Rules we take unchanged come from their own package, installed through ours: the package's `.vale.ini` lists alex's release URL, pinned to its SHA-256 digest, under `Packages` and turns on the alex rules we use one by one, so `vale sync` installs alex beside `Solstice` and an app can still turn any of them off. A package's rules can't be turned on with `BasedOnStyles` there: the app's `BasedOnStyles = Solstice` replaces it.

_Amended December 29, 2026, in S-5:_ A rule we change only by adding exceptions extends the package's rule instead of copying it, as `Solstice.Ablist` extends `alex.Ablist` to take "disabled," so it keeps every later fix of the parent. A vocabulary entry would exempt the word from every rule, the case checks included. An app that needs its own exception to an alex rule, such as "host" for a server, keeps one such rule in a style of its own and turns it on in place of alex's, the one style an app lists beside `Solstice`.

### Consequences

- Good, because one change to a rule reaches every app, and Red Hat and GitLab maintain their own packages for the same reason.
- Good, because Vale is a single binary with an official GitHub Action, editor plugins, and a language server.
- Good, because one version in an app's `package.json` pins the rules, the command, and Vale, and Renovate and Dependabot update it like any other dependency. MUI ships its Vale style inside an npm package the same way, and Summit already publishes `@bysolstice` packages to npm.
- Bad, because the first `vale sync` after a package update downloads alex from GitHub, so it needs network where the rest of the package installs from npm alone. Dependabot can't see the pinned URL, so alex is updated by hand.
- Bad, because Vale has no ICU support and can't tell element types apart in a catalog on its own (ADR 0002).
- Bad, because the repository and the package are public. A private package would need a paid npm organization and a token in every app's CI and on every machine.

## Pros and Cons of the Options

### A Release Archive Pinned by URL

- Good, because it's how most Vale packages are published.
- Bad, because a Node command inside a Vale archive has no precedent, and each app would pin Vale separately.

### Vale, with the Microsoft, Google, or Community Apple Packages

- Bad, because the Microsoft and Google packages contradict their own guides in 11 places, and neither checks the case of buttons or labels.
- Bad, because the community Apple package fails to load in current Vale and flags correct text, such as "iPhone."
- Bad, because Microcopy's sentence-case rule fights the capitalization split (ADR 0003).

### textlint

- Bad, because it ships no rules and no ready style guides, and its strongest rule sets are for Japanese.

### Harper or LanguageTool

- Bad, because they check grammar and spelling and can't enforce a house style.

### Vercel's `title`

- Bad, because it lowercases the particle of a phrasal verb (`Sign in with a Passkey`) and covers capitalization only.

### Written Rules Only

- Bad, because agents write most of the copy, and drift is what prompted this.
