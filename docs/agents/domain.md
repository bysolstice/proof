# Domain Docs

This repo is single-context: the glossary and decisions at its root cover the Vale package and `COPY.md`.

| Doc          | Holds                                                               |
| ------------ | ------------------------------------------------------------------- |
| `CONTEXT.md` | The glossary: each term, its meaning, and the words to avoid for it |
| `docs/adr/`  | The ruleset's decisions, one numbered file each                     |

Where a skill names `GLOSSARY.md`, it means `CONTEXT.md`.

## Before Exploring

Read `CONTEXT.md`, then every ADR that touches the area of the work.

## Vocabulary

- Name a concept by its term in `CONTEXT.md`, whether in an issue title, a proposal, a hypothesis, or a test name.
- Never use a word the glossary lists under _Avoid_.
- A concept missing from the glossary is either language the project does not use or a real gap. Drop the first and raise the second for `/domain-modeling`.

## ADR Conflicts

Output that contradicts an ADR says so in place and never overrides it silently:

> _Contradicts ADR 0003, but worth reopening because…_
