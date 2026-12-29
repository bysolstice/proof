# Proof

The copy ruleset shared by every Solstice product: Summit, Orbit, and Hyphen.

- `COPY.md` states every rule and marks the ones no tool checks.
- The Vale style, `Solstice`, checks the rest in each app's gate.
- `docs/adr/` records why the rules are what they are.
- `CONTEXT.md` and `docs/agents/` guide the agents that work on this repository.

The npm package `@bysolstice/proof` carries the style, the `proof` command that lints catalogs, Vale itself, and an agent skill that reviews what lint can't check. An app installs it as a dev dependency, points `Packages` in its `.vale.ini` at the style inside `node_modules`, and lists `BasedOnStyles = Solstice`. The command runs `vale sync` and Vale for it.

## Using It in an App

Install the package as a dev dependency:

```sh
pnpm add --save-dev @bysolstice/proof
```

Add a `.vale.ini` that reads the catalogs through the package's View:

```ini
StylesPath = .vale
Packages = ./node_modules/@bysolstice/proof/vale

[lang/**/*.json]
View = Solstice
BasedOnStyles = Solstice
```

The package ships the `Solstice` vocabulary, which holds the longer acronyms and the key names every app shares. An acronym with two capitals needs no entry, and a doc can spell an acronym out instead, as `COPY.md` says. Put the app's own names, terms, and acronyms in a [vocabulary](https://docs.vale.sh/keys/vocabularies) of its own, such as `.vale/config/vocabularies/App/accept.txt`, and add `Vocab = App` to the `.vale.ini`. Vale applies both, so the case, spelling, and acronym checks accept every term in either. Write an acronym in capitals, with `s?` when its plural appears: `SAMLs?`.

A vocabulary entry exempts its word from every check, the case checks included. To pass a word alex flags in its technical sense, such as `host` for a server or `whitespace`, without that, give the app a rule that [extends](https://docs.vale.sh/topics/styles#extending-another-rule) alex's and lists the word under `exceptions`, as `Solstice.Ablist` does for `disabled`. Keep it in a style of the app's own, such as `.vale/App/Gendered.yml`:

```yaml
extends: alex.Gendered
exceptions:
    - (?i)hosts?
```

Then turn alex's rule off and the app's on in the `.vale.ini`:

```ini
[*]
alex.Gendered = NO
App.Gendered = YES
```

The sentence-case and lowercase checks still read the word's capitals, so `the Host field` in a hint still fails. Keep `.vale/App/` in Git with the vocabulary.

Ignore in Git what the command installs from the package but keep the app's vocabulary:

```gitignore
.vale/.vale-config/
.vale/Solstice/
.vale/alex/
.vale/config/views/Solstice.yml
.vale/config/vocabularies/Solstice/
```

Lint the catalogs with the command, which syncs the style when it has changed. The style installs the alex package from GitHub, so that sync needs network:

```sh
pnpm exec proof lang/en-US/*.json
```

Each alert names the catalog, the line, the check, and the key, plus the branch of a plural or select that has the problem:

```text
lang/en-US/keys.json:6:24: error Solstice.TitleCase: revokeKey.countLabel [count: other]: Write this in Title Case: '2 Keys'.
```

The command exits 1 when any alert is an error. Once every key in the app's catalogs ends in its element type, add `--require-types` to reject any key that doesn't.

### Catalog Formats

The command reads plain strings by default, the JSON that i18next and the FormatJS compiler write. A catalog can nest its keys in groups, list them flat with dotted keys, or mix the two. A dotted key's last segment is its element type, so `dataTable.rowDetails.previousRowTooltip` is a tooltip:

```json
{ "dataTable.rowDetails.previousRowTooltip": "Previous Row" }
```

For FormatJS source catalogs, which hold a `defaultMessage` and an optional `description` under each message ID, add `--format formatjs`:

```json
{
    "dataTable.rowDetails.previousRowTooltip": {
        "defaultMessage": "Previous Row",
        "description": "Tooltip on the button that shows the row above."
    }
}
```

```sh
pnpm exec proof --format formatjs src/messages/en-US.json
```

The command lints each `defaultMessage` under the element type of its ID and each `description` as plain prose, with the rules `COPY.md` sets for docs. An alert in a description names its ID with `[description]`. The command ignores the fields `formatjs extract` adds, such as `file` and `start`, and a `description` that's an object. A section of the app's `.vale.ini` that matches `*.md` applies to descriptions too, so keep `BasedOnStyles = Solstice` out of one.

Each format ships as a JSON Schema that an editor can map to the catalogs and that `--require-types` enforces: `@bysolstice/proof/catalog.schema.json` for plain strings and `@bysolstice/proof/formatjs-catalog.schema.json` for FormatJS.

The package's config also gives the app's Markdown and MDX the rules `COPY.md` sets for docs, so the `.vale.ini` needs no section for them. Keep `BasedOnStyles = Solstice` in the catalogs' section alone: on docs, it would turn on the interface rules too. Once the command or `vale sync` has synced the style, lint the docs with Vale itself:

```sh
pnpm exec vale sync
pnpm exec vale README.md docs
```

Vale skips code spans, code blocks, and URLs, and it exits 1 when any alert is an error.

## Reviewing Copy with an Agent

Lint can't check the rules `COPY.md` marks _(unchecked)_, such as what "we" means or whether a button hands off to the browser. The package ships an [Agent Skill](https://agentskills.io), `copy-review`, that has an agent review a change against them. It runs `proof` first and leaves what lint reports to lint. Then it reports each finding with its key, its rule, and its fix. It reads `COPY.md` from the installed package, so the rules it applies are the ones the app's version of the package has.

The skill sits at `skills/copy-review/SKILL.md` in the package, where pnpm and Vercel's `skills` command look for skills. Each links it from `node_modules` into the skill folders agents read, such as `.agents/skills` and `.claude/skills`, so it updates with the package.

### Linking with `pnpm`

pnpm 12.11 and later link the [agent skills](https://pnpm.io/agent-skills) of direct dependencies once you approve the package. pnpm links only into skill folders that already exist at the workspace root, so create them first:

```sh
mkdir -p .agents/skills .claude/skills
pnpm install
pnpm approve @bysolstice/proof
```

`pnpm install` lists `@bysolstice/proof` as awaiting approval. Then [`pnpm approve`](https://pnpm.io/cli/permissions) records the approval in `pnpm-workspace.yaml` and links the skill into each folder. pnpm also writes a `.gitignore` in each folder that ignores its links. Commit `pnpm-workspace.yaml` and the two `.gitignore` files, and every later `pnpm install` links the skill again.

### Linking with the `skills` Command

The [`skills` command](https://github.com/vercel-labs/skills) needs Node 22.20 or later and reads the packages in `node_modules`, so Yarn needs `nodeLinker: node-modules` in its `.yarnrc.yml`. [`skills sync`](https://github.com/vercel-labs/skills/blob/main/docs/commands.md#skills-sync) creates `.agents/skills`, links the skills of installed packages into it, and adds a link for each agent that `-a` names or that it detects:

```sh
npx skills sync -a claude-code
```

Run it with `yarn dlx` or `bunx` in place of `npx` under Yarn or Bun. It records the skill in `skills-lock.json` and ignores the links in `.gitignore`. To link the skill again after every install, add the command as a dev dependency, with `npm install -D skills`, `yarn add -D skills`, or `bun add -d skills`, and run it from a `postinstall` script, which npm, Yarn, and Bun all run:

```json
{
    "scripts": {
        "postinstall": "skills sync -a claude-code -y"
    }
}
```

Commit `package.json`, `skills-lock.json`, and `.gitignore`.

### Running It

Ask the agent to review the copy, or name the skill, such as `/copy-review` in Claude Code. With no other instructions, it reviews the designs the change links and the branch's catalog changes against the default branch. It edits none of the app's files, so a reviewer subagent or a forked context can run it as it is. The only files it writes are the style that `proof` syncs.

## Working on It

The repository runs on Node 26 and pnpm 12, with Vite+ for formatting, linting, tests, and the build. It lints its own Markdown the way an app does, with its own words in `.vale/config/vocabularies/Proof`.

| Command                 | What it does                                                               |
| ----------------------- | -------------------------------------------------------------------------- |
| `pnpm run check`        | Runs the static checks, then the tests: the gate                           |
| `pnpm run static:check` | Checks formatting, lint, types, and the Markdown's prose                   |
| `pnpm run check:fix`    | Fixes formatting and lint                                                  |
| `pnpm run test`         | Runs the command's tests, then each Vale rule's cases                      |
| `pnpm run generate`     | Writes the View, the schemas, and the rules' scopes from the element types |
| `pnpm run build`        | Bundles the command into `dist/`                                           |

A release is a tag, such as `@bysolstice/proof@0.2.0`, on a commit of `main` whose tests passed and whose `package.json` has that version. The release workflow publishes the package to npm and creates the GitHub release.

## License

[MIT](LICENSE). The rules copied from other packages keep their own notices in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
