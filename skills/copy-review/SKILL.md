---
name: copy-review
description: Reviews interface copy against the Solstice copy rules that lint can't check and leaves the rest to the proof command it runs first. Use it in an app that installs @bysolstice/proof when a change, such as a pull request, adds or rewrites catalog strings or the designs they come from.
---

# `COPY.md` Review

`COPY.md` is the copy ruleset of every Solstice product, and the `proof` command checks most of its rules. You review the rest: the rules marked _(unchecked)_, which need judgment, such as what "we" means, whether a tooltip names an action, or whether a button hands off to the browser.

This file is all you get. You might run in a fresh context, as a forked skill or a reviewer subagent, so take the change to review from your request and the repository, never from a conversation you can't see. Don't change files: report what to fix and leave the fixes to whoever asked.

## 1. Run `proof` First

Run the app's lint script, the one in `package.json` that runs `proof`. Use the package manager its lockfile names: `pnpm run lint:copy` in a pnpm app. Without a script, run `proof` on the app's catalogs with the options the app uses, such as `--format formatjs` or `--require-types`:

```sh
pnpm exec proof --format formatjs src/messages/en-US.json
```

Lint owns every alert it prints. Don't repeat them or review the rules they come from. When `proof` can't run, such as without network for the first sync of its style, say so in your report and review anyway. The command writes nothing but the style it syncs into the app's `StylesPath`.

## 2. Read the Rules from the Installed Package

Read all of the app's copy of `COPY.md`, which the package ships. It's the first of these that exists:

- `node_modules/@bysolstice/proof/COPY.md` in the app's directory, the one whose `package.json` lists `@bysolstice/proof`
- in a monorepo that hoists the package, the path this command prints from that directory:

```sh
node -p "require.resolve('@bysolstice/proof/COPY.md')"
```

- in the package's own repository, `COPY.md` two folders above the real path of this `SKILL.md` once you follow any link to it

Apply that file and no other version of the rules, not even one you remember. It's the version the app installed. Only when none of these exists, stop and report that the app needs a version of `@bysolstice/proof` that ships `COPY.md`.

You review every rule that ends in _(unchecked)_. A rule that names a check, such as `(Solstice.TitleCase)`, belongs to lint. Where a rule names a check and then adds an unchecked sentence, such as "Whether a title asks is the writer's call," you review only that sentence. A FormatJS message's `description` follows the docs rules: the Docs section's own and those of the sections it names, such as Commas. Every other rule applies to the messages and the designs.

## 3. Find the Change

Review what your request names, such as files, keys, a branch, a pull request, or a design. When it names nothing, review the working tree and the files Git doesn't track yet against the branch it will merge into: `origin/HEAD`, or else `origin/main`.

```sh
base="$(git merge-base HEAD origin/HEAD 2>/dev/null || git merge-base HEAD origin/main)"
git diff "$base" --stat
git diff "$base" -- src/messages
git ls-files --others --exclude-standard
```

The catalogs are the files the app's lint script passes to `proof`. For each key the change adds or rewrites, gather what the rules need:

- Collect the key and its element type, which is the longest type in the Element Types table that the key's last dotted segment ends in.
- Collect its message, each branch of its ICU `plural` and `select`, and, in a FormatJS catalog, its `description`.
- Collect the other keys of its group. Many rules compare strings that show together, such as the title, body, and buttons of one dialog.
- Find the code that renders it by searching the source for the key. Only the code shows whether a string is joined to other text, whether a value arrives formatted, what a button does, which component draws an empty state, and whether a control is `disabled`.

## 4. Review Each String Against Each Unchecked Rule

Take the unchecked rules one at a time and check every changed string each one applies to. A rule you skip is a rule nobody checks. The rule's own words are the standard, so quote them, and never report a preference no rule states.

Some rules turn on facts outside the string. Find the fact before you judge:

- The element type: a key with the wrong suffix gets the wrong checks. A short fact under an item's name is `Metadata`, not a `Description`, and its fix is the key with the right suffix.
- "We": read the string as the person would. "We" is right only when the product caused the problem or acts for the person.
- A button that hands off: read its handler. A redirect, a new window, a sign-in with another service, or a passkey or other system prompt hands off to the browser or the system.
- A tooltip: find the button or menu item that does the same thing. The tooltip matches it.
- A confirmation: read the title, body, and buttons of its dialog together.

When the fact is out of reach, such as code in another repository or a screen you can't see, don't guess. List it under open questions.

The designs the strings come from get the same review. Look for them in three places:

- your request
- the change, such as a design report or a screenshot it adds
- the pull request's description, such as a Figma link

Open each with the tools you have, such as a Figma MCP server or an image viewer. Each string in a design needs a key of the right element type, and the design and the catalog need the same words. When you find no design or can't open one, say so in the report.

## 5. Report

Start with lint's result in one line. Then give one finding per broken rule in catalog order:

```text
proof: 2 errors and 1 warning, left to lint

1. src/messages/en-US.json:14 revokeKey.confirmButton
   Rule: "A confirm button repeats the title's verb." (Buttons)
   Fix: "Revoke Key" in place of "Delete Key"
```

Each finding names three things:

- It names the key, with its catalog and line. A string in a design names its frame, its layer, and the key it maps to when it has one.
- It quotes the rule from `COPY.md` and names the section it's in.
- It gives the fix as the exact new string, the renamed key, or the change to the code.

After the findings, list the open questions, then the unchecked rules you couldn't review and why. When no string breaks a rule, write "No findings against the unchecked rules." and name the keys and designs you reviewed.
