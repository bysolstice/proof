# Copy

Every interface string in Summit, Orbit, and Hyphen follows these rules, and their docs follow the ones [Docs](#docs) names. A string's element type decides its case and its ending: Title Case for what names something, sentence case for what states something.

Each rule ends with the check that enforces it, such as `Solstice.TitleCase`. A rule marked _(unchecked)_ is one no tool checks, so the writer and the reviewer hold it. Most checks are Vale rules in the `Solstice` style. The lint command, `proof`, runs the ones that need the raw ICU message: `Solstice.TypedKeys`, `Solstice.Whitespace`, `Solstice.Branches`, `Solstice.Pronouns`, and the bold-tag form of `Solstice.Bold`.

## Keys

- A catalog key ends in its element type, kind first and type last: `createButton`, `rememberDeviceCheckboxLabel`, `searchPromptPlaceholder`. A key that's the type alone, such as `description`, counts too. (`Solstice.TypedKeys`, once the app requires types)
- The longest type a key ends in is its type, so `rememberDeviceCheckboxLabel` is a checkbox label and not a label.
- One key does one job. An icon button's tooltip and its screen-reader label are two keys, even when they say the same words. _(unchecked)_
- A feature's strings stay together in one group of its namespace. _(unchecked)_
- A sentence is one message, never glued from pieces, and a message never starts or ends with a space. (`Solstice.Whitespace`)
- Code never joins a translated string to other text, such as `t('deleteButton') + ' ' + name`. A value reaches a message through a placeholder. _(unchecked)_
- Grammar that changes with a value goes through ICU `select` or `plural`, never through code. _(unchecked)_
- A message expands to at most 20 strings. Split one that needs more into keys. (`Solstice.Branches`)

## Element Types

| Type                    | Key suffix                                                 | Case     | Ending                         | Example                                      |
| ----------------------- | ---------------------------------------------------------- | -------- | ------------------------------ | -------------------------------------------- |
| Page title              | `PageTitle`                                                | Title    | none, `?` when it asks         | Business Details                             |
| Dialog, alert title     | `DialogTitle`, `AlertTitle`                                | Title    | none, `?` when it asks         | Revoke Raycast?                              |
| Section heading         | `Heading`                                                  | Title    | none, `?` when it asks         | Language and Region                          |
| Empty-state title       | `EmptyTitle`                                               | Title    | none, `?` when it asks         | No API Keys Yet                              |
| Notification title      | `NotificationTitle`                                        | Title    | none, `?` when it asks         | Invitation Accepted                          |
| Button                  | `Button`                                                   | Title    | none, `…` when it opens a step | Create API Key…                              |
| Loading button          | `LoadingButton`                                            | Title    | `…`                            | Sending Invites…                             |
| Link acting as a button | `Link`                                                     | Title    | none                           | Back to Northwind Studio                     |
| Menu title              | `MenuTitle`                                                | Title    | none                           | Sort By                                      |
| Menu item               | `MenuItem`                                                 | Title    | none, `…` when it opens a step | Change Role…                                 |
| Tab, segment            | `Tab`, `Segment`                                           | Title    | none                           | Pending Invitations                          |
| Nav group, nav item     | `NavGroup`, `NavItem`                                      | Title    | none                           | Plan and Billing                             |
| Column heading          | `Column`                                                   | Title    | none                           | Last Used                                    |
| Form field label        | `Label`                                                    | Title    | none                           | Email Addresses                              |
| Settings row label      | `RowLabel`                                                 | Title    | none                           | First Day of the Week                        |
| Tooltip                 | `Tooltip`                                                  | Title    | none                           | Copy Key ID                                  |
| Status                  | `Status`                                                   | Title    | none                           | Past Due                                     |
| Checkbox, switch label  | `CheckboxLabel`, `SwitchLabel`                             | sentence | none                           | Remember this device                         |
| Metadata                | `Metadata`                                                 | sentence | none                           | Invited by Leonard Hettinger                 |
| Description             | `Description`                                              | sentence | `.`, or `?` when it asks       | New to Orbit?                                |
| Hint, error             | `Hint`, `Error`                                            | sentence | `.`                            | Separate addresses with commas.              |
| Body                    | `AlertBody`, `DialogBody`, `EmptyBody`, `NotificationBody` | sentence | `.`                            | Scripts using this key stop working at once. |
| Toast                   | `Toast`                                                    | sentence | none                           | Raycast revoked                              |
| Loading line            | `Loading`                                                  | sentence | `…`                            | Loading members…                             |
| Prompt placeholder      | `PromptPlaceholder`                                        | sentence | `…`                            | Search members…                              |
| Example placeholder     | `ExamplePlaceholder`                                       | as typed | none                           | ada@example.com                              |
| Screen-reader label     | `AriaLabel`                                                | sentence | none                           | Copy key ID                                  |
| Email subject           | `EmailSubject`                                             | sentence | none                           | Ada Lovelace invited you to Northwind Studio |

- A banner's title is an `AlertTitle`, and its body an `AlertBody`.
- An email's heading is a `Heading`, its paragraphs are a `NotificationBody`, its button is a `Button`, and its plain link is a `Link`.

## Title Case

Title Case follows Apple's style. (`Solstice.TitleCase`)

- Capitalize the first word, the last word, and every noun, pronoun, verb, adjective, and adverb, however short: "Is," "It," "Be," "This," and "Your."
- Lowercase articles (a, an, the) and coordinating conjunctions (and, but, or, nor, for, yet, so).
- Lowercase prepositions of four letters or fewer, such as at, by, for, from, in, into, of, off, on, onto, out, over, per, to, up, upon, via, and with: "Sign In with a Passkey." Capitalize longer ones: "Learn About Integrations."
- Capitalize the particle of a phrasal verb, in any form of the verb: "Set Up," "Sign In," "Signing In…," "Turn Off." The check knows a list of phrasal verbs; one outside it needs a new entry.
- Lowercase "as" everywhere but the first word: "Export as PDF," "Save as…"
- Capitalize the first word after a colon.
- Capitalize both parts of a hyphenated word, except "Built-in" and "Plug-in": "High-Level Events."
- Keep the case of a word with a capital inside it, such as iPhone or macOS, and of every term in the app's vocabulary.

## Sentence Case

Capitalize the first word of each sentence, proper nouns, and proper adjectives, and nothing else. A name keeps its capitals when the app's vocabulary lists it. (`Solstice.SentenceCase`)

- A domain term, such as owner, workspace, or invitation, is lowercase inside a sentence. Only real names keep their capitals. _(unchecked)_
- A checkbox or switch label is sentence case even when it's a full sentence: "I agree to the Terms of Service."

## Endings

The ending follows the element type, not the grammar.

- Hints, errors, and bodies end with a period. A period that ends a quotation goes inside the closing quote. (`Solstice.PeriodEnding`)
- Descriptions end with a period, or with a question mark when they ask: "New to Orbit?" (`Solstice.DescriptionEnding`) Whether a description asks is the writer's call. _(unchecked)_
- Titles end with nothing, or with a question mark when they ask: "Revoke Raycast?" (`Solstice.TitleEnding`) Whether a title asks is the writer's call. _(unchecked)_
- Buttons and menu items end with nothing, or with an ellipsis when they open a step that needs more input before the action completes: "Change Role…" (`Solstice.ButtonEnding`)
- Loading buttons, loading lines, and prompt placeholders end with an ellipsis. (`Solstice.EllipsisEnding`)
- Every other type ends with no punctuation. (`Solstice.NoEnding`)

## Titles

- A title is a fragment and never has a subject: "A Problem on Our End," not `We Hit a Snag`. "We" and "you" go in the body. (`Solstice.TitleSubject`, a warning)
- A title that asks still has no subject: "Revoke Raycast?"
- No string opens with `Couldn’t`, `Can’t`, `Cannot`, `Unable to`, or `Failed to`. A title is a noun phrase, and a message gets a subject: "We couldn’t save your changes." (`Solstice.Openers`)

## Punctuation and Typography

- Use the ellipsis character (…), never three periods. (`Solstice.Ellipsis`)
- Use an en dash only for a range, with no space on either side: "9:00–17:00." (`Solstice.EnDash`)
- Use no em dashes. Use two sentences, a comma, or a colon instead. (`Solstice.EmDash`) A component's own glyph, such as Summit's empty value, isn't copy.
- Use a hyphen only inside a word. (`Solstice.Hyphens`)
- Use curly quotes and apostrophes. (`Solstice.Quotes`)
- Put periods and commas inside a closing quote. (`Solstice.QuotePunctuation`) Put colons and semicolons outside it, and a question mark inside only when it belongs to the quotation. _(unchecked)_
- Write "and," never an ampersand. A name that holds an ampersand, such as "Halden & Co," reaches copy through a placeholder. (`Solstice.Ampersand`)
- Use no exclamation marks. (`Solstice.Exclamation`)
- Use no emoji. (`Solstice.Emoji`)
- Use no bold. Emphasis comes from components. (`Solstice.Bold`)
- Write no word in all caps, except an allowed acronym. (`Solstice.Acronyms`)

## Commas

Commas follow the rules in [Extended Rules for Using Commas](https://owl.purdue.edu/owl/general_writing/punctuation/commas/extended_rules_for_commas.html), from Purdue OWL, restated here.

- Put a comma before the last item of a series of three or more: "Create, rotate, or revoke keys." (`Solstice.OxfordComma`)
- Put a comma before "and," "but," "or," "nor," "for," "so," or "yet" when it joins two clauses that could each stand as a sentence. _(unchecked)_
- Put a comma after a clause or a long phrase that opens a sentence. _(unchecked)_
- Set off with commas a word, phrase, or clause the sentence could lose without changing its meaning. Never set off one it needs, such as a clause that starts with "that." _(unchecked)_
- Put a comma between two adjectives that each describe the noun on their own, the ones you could join with "and." _(unchecked)_
- Put no comma between the two verbs that share one subject: "The command expands each branch and runs Vale." (`Solstice.CompoundPredicate`)
- Put no comma between a subject and its verb. _(unchecked)_
- Put no comma between the two parts of a compound subject or object. _(unchecked)_
- Put no comma after a main clause before the dependent clause that follows it, unless the dependent clause sets up a strong contrast. _(unchecked)_

## Acronyms

- Use only the acronyms in the package's `Solstice` vocabulary, which every app shares, and those in the app's own vocabulary. The shared ones are API, URL, ID, PDF, CSV, SSO, and 2FA. (`Solstice.Acronyms`)
- A vocabulary lists each acronym in capitals, with `s?` when its plural appears: `SAMLs?`. A lowercase entry doesn't accept the acronym in capitals. (`Solstice.Acronyms`)
- An acronym never takes `’s`. A plural takes a bare s, "APIs," and a possessive is rewritten: "the API rate limit," not `the API’s rate limit`. (`Solstice.AcronymApostrophe`)
- Write an acronym without periods. (`Solstice.AcronymPeriods`)

## Words

- Write "sign in," never `log in` or `login`. (`Solstice.SignIn`)
- Never write `click` or `tap`. Name the control or use "select." (`Solstice.ClickTap`)
- Never write `please`, `sorry`, `oops`, `uh-oh`, `invalid`, `illegal`, `successfully`, `simply`, `just`, `easy`, `quick`, `nothing here`, or `no data`. (`Solstice.Banned`)
- Never write `e.g.`, `i.e.`, or `etc.` Write "such as," "that is," or the whole list. (`Solstice.LatinAbbreviations`)
- Write `failed` only in a status: "Payment Failed." (`Solstice.Failed`)
- A button is never `OK`, `Submit`, `Yes`, or `No`. (`Solstice.ButtonWords`)
- A control named in a sentence uses its exact label and case, with no quotes, position, or color: "Select Create API Key." _(unchecked)_

## Voice

- "You" addresses the person. _(unchecked)_
- Write "your" only when leaving it out makes the meaning unclear: "Delete Your Account?" but "Keys," not `Your Keys`. (`Solstice.TitleYour`, a warning on a title that starts with it)
- Never write `my`, except in consent in the person's own voice: "I agree to the Terms of Service." (`Solstice.My`, a warning)
- "We" means the product, and only when it caused a problem or acts for the person: "We couldn’t save your changes." _(unchecked)_
- Always use contractions. (`Solstice.Contractions`)
- "Can" means able to and "might" means possibly. Never write `may`. (`Solstice.May`)

## Spelling

- Use US spelling, by Merriam-Webster. (`Solstice.Spelling`, a warning that checks Vale's US dictionary, and `Solstice.USSpelling`, which rejects British spellings)
- An app's names and terms go in its Vale vocabulary.

## Inclusive Language

Use the inclusive language of alex's word lists. (`alex.Ablist`, `alex.Gendered`, `alex.LGBTQ`, `alex.Race`, `alex.Suicide`, and `alex.ProfanityLikely`, all warnings from the alex package, which `@bysolstice/proof` installs)

## Names and Pronouns

- A name shows exactly as the person entered it, or their email when there's no name, and reaches copy through a placeholder. _(unchecked)_
- Prefer the name to a pronoun. A pronoun goes in only through an ICU `select` on a `pronoun` argument, with "they" as `other`, so a future pronoun setting needs no copy change: `{pronoun, select, female {her} male {him} other {them}}`. (`Solstice.Pronouns` rejects `he`, `she`, `him`, `her`, and their other forms outside a select)

## Values

- A catalog never holds a formatted number, date, time, or amount. It holds an ICU placeholder, which `Intl` fills through Summit's formatters with the person's settings. Which form shows, such as "Yesterday" or "Nov 2," is Summit's default for the component. _(unchecked)_
- Write numbers as numerals. A count goes through an ICU `plural`, and zero through `=0` or the empty state. _(unchecked)_
- Never spell out a keyboard shortcut. Summit's Shortcut component draws it, and a sentence takes a `{shortcut}` placeholder. (`Solstice.Shortcuts`)

## Length

The check counts code points, which for copy is the characters a person sees. A placeholder counts as one character, so leave room for the value that fills it.

- Buttons, loading buttons, menu items, tabs, and nav items have at most 24 characters. (`Solstice.ControlLength`)
- Toasts have at most 40 characters. (`Solstice.ToastLength`)
- Titles have at most 40 characters. (`Solstice.TitleLength`)
- Tooltips have at most 75 characters. (`Solstice.TooltipLength`)
- Hints and errors have at most two sentences. (`Solstice.SentenceCount`)

## Buttons

- A button is a verb and a noun, with no article: "Revoke Key." Save, Cancel, Done, Close, and Continue stand alone. _(unchecked)_
- A confirm button repeats the title's verb. _(unchecked)_
- Cancel always cancels. _(unchecked)_
- A loading button is its button's verb in the `-ing` form, with the same noun: "Send Invites" becomes "Sending Invites…" When the button hands off to the browser or the system, its loading label says what the app is waiting for instead: "Continue with Passkey" becomes "Waiting for Passkey…" _(unchecked)_
- A button that hands off to the browser or another service ends with no ellipsis, even when that service asks for input: "Add Passkey," "Connect." The ellipsis is for a step in the app that asks for input: "Upload Picture…" _(unchecked)_

## Patterns

### Tooltips

A tooltip names what its control does and starts with a verb, and it matches the button or menu item that does the same thing. An explanation goes in a hint or a description. _(unchecked)_

### Toasts

A toast names the record when the record has a name: "Raycast revoked." _(unchecked)_

### Screen-Reader Labels

A screen-reader label never names the control's type, and it names the record when the control repeats on each row: "Copy key ID for Raycast." _(unchecked)_

### Errors

An error says what to do, next to its cause, without blame. The form keeps what the person typed, except a password after a failed sign-in. When the cause is unknown, the error says so. _(unchecked)_

### Empty States

The title says what's missing, the body says what's next, and the button matches the title's noun. A filtered list that matches nothing is its own state, with its own copy. Empty states use Summit's ContentState. _(unchecked)_

### Destructive Confirmations

The title repeats the verb and names the record: "Revoke Raycast?" The body says what's lost and ends with "You can’t undo this." when that's true. The confirm button repeats the verb, in the destructive style. A reversible action skips the dialog and offers Undo in its toast. _(unchecked)_

### Access Denied

The copy says what's blocked and who can grant access, as far as the screen knows. Otherwise it uses the general form: "Ask someone who manages roles in {workspace}." _(unchecked)_

### Banners

A banner has an optional Title Case title, a body of sentences that end with periods, and at most one action. _(unchecked)_

### Unavailable Controls

Avoid `disabled` controls. Hide an action the person has no permission for. Replace a control that a missing step blocks with guidance and a link to the step. Keep a form's submit button enabled and show its errors, keep a loading button enabled, and make a field the person can't edit read-only, not `disabled`. _(unchecked)_

### Lists

A list's items are all fragments without periods, or all sentences with periods, with no "and" or "or" after the second-last item. _(unchecked)_

### Emails

An email covers one event and one action: a Title Case button and a plain link to the same place. It's sent by "Orbit" with no sign-off. An optional email says why the person got it and links to their notification settings; a security email doesn't. _(unchecked)_

### Designs

Figma can't be linted. Designs follow these rules, and a design report lists every string with its element type. _(unchecked)_

## Docs

Docs are a repository's Markdown and MDX files, and agents read them most. They follow Commas, Acronyms, Spelling, and Inclusive Language, the closing-quote rule and the dash and hyphen rules of Punctuation and Typography, the words `Solstice.Banned` rejects, and the rules here. The other rules are for interface strings, and the package's Vale config leaves their checks off docs.

- A heading is in Title Case, the same as a section heading. (`Solstice.HeadingCase`) It ends with nothing, or with a question mark when it asks. (`Solstice.TitleEnding`)
- Always use contractions. (`Solstice.Contractions`)
- A list follows [Lists](#lists): its items are all fragments or all sentences. Vale reads each item alone, so no check compares them. _(unchecked)_
- "You" is the reader, most often an agent. "We" is Solstice, the team that owns the doc. _(unchecked)_
- Code, commands, file names, and URLs go in code spans, code blocks, or links, which the checks skip. _(unchecked)_
- Quotes hold copy that follows these rules, and the checks read it. Copy a doc forbids, such as a banned word, goes in a code span. _(unchecked)_
