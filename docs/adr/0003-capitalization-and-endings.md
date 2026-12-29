---
status: accepted
date: 2026-12-27
decision-makers: Raven Pierce
consulted: Claude (AI assistant, design review session)
informed: none
---

# Capitalization and Endings

## Context and Problem Statement

Most design systems use sentence case for every interface string: Material, Primer, Carbon, Polaris, Atlassian, GOV.UK, Microsoft, and Google. Apple fixes Title Case for buttons, menus, tabs, and notification titles and sentence case for tooltips and alert messages. It leaves the rest to each app: "Choose a style for each UI element type and use it consistently throughout your app." Vercel uses Title Case for headings and buttons, and Amp uses it in many places.

Most guides also decide ending punctuation by grammar: a full sentence ends with a period, and a fragment doesn't. Neither a linter nor an agent can tell the two apart reliably.

Which strings are Title Case, which end with punctuation, and how does Title Case apply?

## Decision Drivers

- Each element type has one case and one ending, so no string needs judgment.
- Apple is the base, where Apple decides.
- The result reads well when a screen is drawn whole, judged on sketches of every case.

## Considered Options

- Title Case for what names, sentence case for what states
- Sentence case everywhere
- Apple's minimum: Title Case only where Apple fixes it
- Vercel's: Title Case for headings and buttons only
- Title Case wherever it can go

Title Case styles: Apple's, AP, and Chicago.

## Decision Outcome

Chosen options: "Title Case for what names" and "Apple's."

Title Case covers everything that names something: page, dialog, alert, section, empty-state, and notification titles; buttons, links that act as buttons, menu titles and items, tabs, segmented controls, and nav groups and items; column headings, statuses, and tooltips; and labels that name a value, on a form field or a settings row. Sentence case covers everything that states something: checkbox and switch labels, descriptions, hints, errors, bodies, toasts, loading lines, placeholders, screen-reader labels, and email subjects. A checkbox or switch label is a statement, and some must be full sentences ("I agree to the Terms of Service"), so its whole type is sentence case.

_Amended December 29, 2026, in S-4:_ A third case, lowercase, covers what joins two elements: the Connector type, a word or phrase that continues the element beside it, such as "or," "is any of," or "through Design." It neither names nor states, and it reads as part of the sentence around it, so it's lowercase with no ending. A name or an acronym in it keeps its capitals when the app's vocabulary lists it.

The ending follows the element type, not the grammar. Hints, errors, and the bodies of alerts, dialogs, empty states, and notifications end with a period. A description ends with a period, or with a question mark when it asks. Everything else has no ending, except a title that asks, which ends with a question mark. An ellipsis marks a button or menu item that opens a step, a loading state, and a prompt placeholder.

A title is always a fragment and never has a subject, so it never reads as a headline ("Unexpected Error," not `We Hit a Snag`).

Title Case follows Apple. Prepositions of four letters or fewer stay lowercase, and longer ones are capitalized. A phrasal verb's particle is capitalized. "Is," "It," and "Be" are capitalized, and "as" is lowercase everywhere but the first word. Both parts of a hyphenated word are capitalized except "Built-in" and "Plug-in." Neither of Vale's built-in styles matches it, so the check is a `script` rule with a list of phrasal verbs.

_Amended December 29, 2026, in S-4:_ No one reads two types as copy, so they take no case and no ending: Keywords, the words a person types and code matches, such as "ago" or "h hr hrs," and Pattern, a date-fns format string. They still take every rule that isn't a case or an ending. Whether a Keywords string is really never shown is the reviewer's call.

_Amended December 29, 2026, in S-5:_ Keywords and ExamplePlaceholder strings skip the spelling check too, because they're written as a person types them, in abbreviations such as `mins` and `fri` that no dictionary lists. A Pattern's quoted text is still spelled because a person reads it.

_Amended December 29, 2026, in S-4:_ Apple capitalizes the first and last word "regardless of the part of speech," so a short preposition that ends a title is capitalized: "Starts With." A short word in the middle of a longer hyphenated compound stays lowercase, as it would outside one: "Right-to-Left." "Vs" is a short preposition and stays lowercase.

Tooltips break an explicit Apple rule. Apple writes them in sentence case because its tooltips explain, but ours only name the action of a control, and explanations go in hints. A tooltip therefore matches the button or menu item that does the same thing.

### Consequences

- Good, because every case comes from the element type, which the key suffix gives (ADR 0002).
- Good, because one action is spelled one way wherever it shows, in a button, menu item, or tooltip.
- Bad, because a settings card mixes Title Case value rows with sentence-case switch rows.
- Bad, because the Title Case rule is our own script, not a built-in check.

## Pros and Cons of the Options

### Sentence Case Everywhere

- Good, because it's one rule, and Carbon argues Title Case "is difficult to implement consistently across an organization."
- Bad, because it reads worse on Solstice's own screens, and typed keys remove the consistency problem Carbon describes.

### Apple's Minimum

- Bad, because headings in sentence case sat oddly next to Title Case buttons on the same card.

### Vercel's

- Bad, because it leaves menus, tabs, and nav in sentence case beside Title Case buttons. Vercel also labels it a brand preference, and its `AGENTS.md` drops the rule.

### Title Case Wherever It Can Go

- Bad, because statements in Title Case read badly: `An Invoice Is Paid`, `I Agree to the Terms of Service`.

### AP and Chicago

- Bad, because AP capitalizes four-letter prepositions (`Sign In With a Passkey`), and Chicago lowercases long ones (`Learn about Integrations`).
