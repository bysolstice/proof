# Proof

The copy ruleset shared by every Solstice product: Summit, Orbit, and Hyphen.

- `COPY.md` states every rule and marks the ones no tool checks.
- The Vale style, `Solstice`, checks the rest in each app's gate.
- `docs/adr/` records why the rules are what they are.
- `CONTEXT.md` and `docs/agents/` guide the agents that work on this repository.

The npm package `@bysolstice/proof` carries the style, the `proof` command that lints catalogs, and Vale itself. An app installs it as a dev dependency, points `Packages` in its `.vale.ini` at the style inside `node_modules`, and lists `BasedOnStyles = Solstice`. The command runs `vale sync` and Vale for it.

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

The package ships the `Solstice` vocabulary, which holds the acronyms every app shares. Put the app's own names, terms, and acronyms in a [vocabulary](https://docs.vale.sh/keys/vocabularies) of its own, such as `.vale/config/vocabularies/App/accept.txt`, and add `Vocab = App` to the `.vale.ini`. Vale applies both, so the case, spelling, and acronym checks accept every term in either. Write an acronym in capitals, with `s?` when its plural appears: `SAMLs?`.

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

The command exits 1 when any alert is an error. Once every key in the app's catalogs ends in its element type, add `--require-types` to reject any key that doesn't. The same rule ships as a JSON Schema, `@bysolstice/proof/catalog.schema.json`, which an editor can map to the catalogs.

The package's config also gives the app's Markdown and MDX the rules `COPY.md` sets for docs, so the `.vale.ini` needs no section for them. Keep `BasedOnStyles = Solstice` in the catalogs' section alone: on docs, it would turn on the interface rules too. Lint the docs with Vale itself, once the command or `vale sync` has synced the style:

```sh
pnpm exec vale sync
pnpm exec vale README.md docs
```

Vale skips code spans, code blocks, and URLs, and it exits 1 when any alert is an error.

## Working on It

The repository runs on Node 26 and pnpm 12, with Vite+ for formatting, linting, tests, and the build. It lints its own Markdown the way an app does, with its own words in `.vale/config/vocabularies/Proof`.

| Command                 | What it does                                                              |
| ----------------------- | ------------------------------------------------------------------------- |
| `pnpm run check`        | Runs the static checks, then the tests: the gate                          |
| `pnpm run static:check` | Checks formatting, lint, types, and the Markdown's prose                  |
| `pnpm run check:fix`    | Fixes formatting and lint                                                 |
| `pnpm run test`         | Runs the command's tests, then each Vale rule's cases                     |
| `pnpm run generate`     | Writes the View, the schema, and the rules' scopes from the element types |
| `pnpm run build`        | Bundles the command into `dist/`                                          |

A release is a tag, such as `@bysolstice/proof@0.2.0`, on a commit of `main` whose tests passed and whose `package.json` has that version. The release workflow publishes the package to npm and creates the GitHub release.

## License

[MIT](LICENSE). The rules copied from other packages keep their own notices in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
