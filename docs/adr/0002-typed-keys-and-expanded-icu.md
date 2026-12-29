---
status: accepted
date: 2026-12-27
decision-makers: Raven Pierce
consulted: Claude (AI assistant, design review session)
informed: none
---

# Typed Keys and Expanded ICU

## Context and Problem Statement

The rules differ by element type: a button is Title Case with no ending, and a hint is sentence case with a period (ADR 0003). Copy lives in JSON catalogs of ICU messages, which Orbit uses today and Summit will before it adopts this package. A Vale View sees only a catalog's keys, nesting, and values, so it can't read a comment or a second file to learn what a string is. Vale also reads ICU syntax as words: in a test on Vale 3.33.2, a sentence-case rule asked for `{count, …}` to become `{Count, …}`.

How does Vale know each string's element type, and how does it lint ICU messages?

## Decision Drivers

- Every string has exactly one element type, known without judgment.
- A feature's strings stay together in one group of its namespace.
- Each plural and select branch is checked as the sentence a person reads.
- The ICU parser is FormatJS's, not a hand-written one.

## Considered Options

How a string's type is known:

- A suffix on the leaf key, kind first and type last (`revokeKey.confirmButton`)
- A group named for the type (`revokeKey.buttons.confirm`)
- One file per type (`buttons.json`)
- Microcopy's I18n View as it ships

How ICU is linted:

- Expanding each branch with `@formatjs/icu-messageformat-parser`, then running Vale
- `TokenIgnores` or `BlockIgnores` patterns over the braces

## Decision Outcome

Chosen options: "a suffix on the leaf key" and "expanding each branch."

Every leaf key ends in its element type, such as `createButton`, `rememberDeviceCheckboxLabel`, or `searchPromptPlaceholder`, and one key does one job. An icon button's tooltip and its screen-reader label are two keys even when they say the same words. The package's View matches the suffix the way Microcopy matches its control keys and gives each type its own scope, so every rule names the types it applies to. Vale can't check key names, so a separate check in the package rejects any key without a known suffix. An app turns that check on once its catalog is typed.

The package ships a command that expands each plural and select branch into its own string with `@formatjs/icu-messageformat-parser`, fills sample values, runs Vale, and reports each alert at its original key. This follows the Vale maintainer's advice for data formats in vale-cli/vale issues #383 and #922.

_Amended December 29, 2026, in S-4:_ The command reads each catalog through the reader for its format, which `--format` chooses, so the rules work on key and message pairs and no format is built into them. The default, `strings`, reads plain strings, nested or flat, as i18next and the FormatJS compiler write them, and a flat key's element type is its last dotted segment: `dataTable.rowDetails.previousRowTooltip` is a tooltip. `formatjs` reads FormatJS source catalogs as `formatjs extract` writes them, lints each `defaultMessage` under the element type of its ID, and lints each string `description` as prose, with the rules `COPY.md` sets for docs. Each format ships a JSON Schema of its own, `catalog.schema.json` and `formatjs-catalog.schema.json`, and `--require-types` enforces it.

_Amended December 29, 2026, in S-4:_ A Pattern message is a date-fns format string, not ICU, so the command doesn't parse or expand it and skips the checks that read the ICU message. It lints only the text inside its single quotes, the part a person reads: `'Week of' PP` is linted as "Week of."

### Consequences

- Good, because a key renamed in code shows its type wherever it's used.
- Good, because translators and the linter see the same branches.
- Bad, because every existing catalog key is renamed in a catalog pass. Orbit's waits for its Inertia app to be deleted.
- Bad, because apps run Vale through the command, not directly.

## Pros and Cons of the Options

### A Group Named for the Type

- Bad, because the strings of one dialog split across sub-groups.

### One File per Type

- Good, because a `.vale.ini` section glob selects it with no View logic.
- Bad, because every feature splits across files.

### Microcopy's I18n View as It Ships

- Bad, because it knows two types only, label and message, so it can't give a button Title Case and a checkbox sentence case.
- Bad, because against Orbit's catalog it missed every `fields.*` and `states.*` key and treated "Delete your account?" as a label.

### Ignore Patterns over the Braces

- Bad, because they apply to markup formats only, and a flat pattern masked only the innermost braces when forced onto JSON.
