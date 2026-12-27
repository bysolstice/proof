# Proof

The copy ruleset shared by every Solstice product: Summit, Orbit, and Hyphen.

- `COPY.md` states every rule and marks the ones no tool checks.
- The Vale style, `Solstice`, checks the rest in each app's gate.
- `docs/adr/` records why the rules are what they are.
- `CONTEXT.md` and `docs/agents/` guide the agents that work on this repository.

The npm package `@bysolstice/proof` carries the style, the `proof` command that lints catalogs, and Vale itself. An app installs it as a dev dependency, points `Packages` in its `.vale.ini` at the style inside `node_modules`, runs `vale sync`, and lists `BasedOnStyles = Solstice`.

## License

[MIT](LICENSE)
