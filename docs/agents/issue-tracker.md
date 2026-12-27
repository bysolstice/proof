# Issue Tracker: Linear

Work on this repo is tracked in Linear, in the Solstice team (key `S`), and every operation goes through the Linear MCP server.

A spec is a project. A ticket is an issue, in its spec's project or, where it has no spec, in no project.

## Conventions

### Projects

- A project follows one of the project templates, `Feature`, `Technical`, `Design`, or `Launch`, and keeps the template's headings.
- Applying a template also creates its preset issues, such as `Write Project Spec`. A project whose spec is already written is created without the template, with the template's headings in its description and the template's milestones added to it.
- Its spec is brief: the why, the what, and the how.
- It is scoped to one to three weeks of work. One that cannot be scoped down is broken into stages.
- It has one lead, who writes its spec and answers for its delivery.
- Its name is a short Title Case noun phrase for the area it covers.
- It gets an icon and a color that suit it. The icon is one of Linear's icons, never an emoji.
- Its summary stays empty.
- It holds no user stories.

### Issues

- An issue is written on an issue template, `General` unless another fits, and keeps the template's headings.
- It is one concrete task with a defined outcome, scoped as small as possible.
- It has one assignee.
- An item under Requirements or To Do is a lowercase fragment with no period. A first word that is a code name, a proper noun, or a glossary term keeps its capital.
- Its title is short Title Case and names what is built.
- It carries one `type` label and one `area` label, plus any other label that applies.
- It carries no triage label.
- It is estimated in T-shirt sizes, XS to XL.
- It carries a priority, Medium unless another fits.
- It holds no user stories.

### Pull Requests

- A pull request is titled with its issue, `S-123: Issue Title`, and the key links the two.
- It is squash-merged, so the commit on `main` carries the same title.
- A commit on its branch is conventional, with the issue as its scope: `feat(S-123): …`.
- Work with no issue stays plain conventional: `build(deps): …`.

### Mentions

- A project or an issue is mentioned in a description with a tag that carries the record's `uuid` and `url`. A Markdown link or a bare URL renders as a plain link.
- A project: `<project id="UUID" label="Name" href="URL/overview" />`
- An issue: `<issue id="UUID" label="S-123" href="URL" />`

## Statuses

### Projects

| Status      | Type      | Meaning                                                                                                 |
| ----------- | --------- | ------------------------------------------------------------------------------------------------------- |
| Backlog     | backlog   | It exists, and its spec is not written.                                                                 |
| Planned     | planned   | Its spec is written from gathered requirements, but its lead still has to read it and scope the issues. |
| Scoping     | started   | Its spec is being divided into issues.                                                                  |
| In Progress | started   | Its issues are being built.                                                                             |
| Maintenance | started   | It has shipped, and fixes from its release are still coming in. It moves to Completed once they stop.   |
| Completed   | completed | Its issues have been closed.                                                                            |
| Canceled    | canceled  | It will not be built.                                                                                   |

### Issues

| Status      | Type      | Meaning                                                                |
| ----------- | --------- | ---------------------------------------------------------------------- |
| Backlog     | backlog   | A new issue is created here. It waits here until it is scoped.         |
| To Do       | unstarted | It is scoped and ready to start.                                       |
| In Progress | started   | It is being worked on.                                                 |
| In Review   | started   | Its pull request is open.                                              |
| Approved    | started   | Its pull request is approved and not yet merged.                       |
| Done        | completed | Its pull request is merged, or its work is finished where it has none. |
| Canceled    | canceled  | It will not be done.                                                   |
| Duplicate   | duplicate | It is covered by another issue.                                        |

## Priorities

| Priority | Meaning                                                                                                  |
| -------- | -------------------------------------------------------------------------------------------------------- |
| Urgent   | Something is broken for users, or security, billing, or data is at risk. It interrupts the work in hand. |
| High     | It blocks other issues or the work of the current cycle.                                                 |
| Medium   | Scoped work with nothing pressing on it.                                                                 |
| Low      | It is worth doing, and nothing waits on it.                                                              |
| None     | It is not prioritized yet.                                                                               |

## Workflow

| Step                               | Skill                                                 | Project     | Issues                                                                                 |
| ---------------------------------- | ----------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------- |
| Create Project from Template       | None                                                  | Backlog     | `Write Project Spec` is created with it, plus `Explore Designs` on a `Feature` project |
| Gather Requirements and Write Spec | `/grill-with-docs` and `/to-spec` in the same session | Planned     | `Write Project Spec` is In Progress, then Done                                         |
| Scope Tickets                      | `/to-tickets` in a new session                        | Scoping     | The tickets are created in Backlog and move to To Do once they are scoped              |
| Build                              | None                                                  | In Progress | The tickets move from To Do to Done                                                    |
| Finish                             | None                                                  | Completed   | The tickets are closed                                                                 |

- `Write Project Spec` is the issue for gathering the requirements and writing the spec. Its pull request carries the ADR and `CONTEXT.md` changes that `/grill-with-docs` makes.
- `Explore Designs` is the first design work of a `Feature` project, started once its spec is written.
- Where `/to-spec` runs and no project exists, it creates the project in Planned without the template, so the project has neither preset issue.

## Operations

A name in code formatting is a Linear MCP tool or one of its parameters.

- `list_issues` and `list_projects` cut a description at about 450 characters. Read the whole of it with `get_issue` or `get_project`.

### Projects

| Operation                        | Call                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| Read Template                    | `list_templates` with `type: "project"`, then `get_template` with the template's `id` |
| Create Project from Template     | `save_project` with `name`, `addTeams: ["Solstice"]`, `lead`, and `template`          |
| Create Project                   | `save_project` with `name`, `addTeams: ["Solstice"]`, `lead`, and `description`       |
| Add Milestone                    | `save_milestone` with `project` and `name`                                            |
| Set Icon and Color               | `save_project` with `icon`, an icon name such as `Rocket`, and `color`, a hex value   |
| Write Spec into Existing Project | `save_project` with `id` and `description`, or with `patch` to change part of it      |
| Set Status                       | `save_project` with `id` and `state`                                                  |
| Find Project                     | `list_projects` with `team: "Solstice"` and `query`, which searches the name          |
| Read Project                     | `get_project` with its name or identifier (`P-S-123`)                                 |
| List Issues                      | `list_issues` with `project`                                                          |

### Issues

| Operation                  | Call                                                                                                                    |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Read Template              | `list_templates` with `type: "issue"`, then `get_template` with the template's `id`                                     |
| Create Issue               | `save_issue` with `team: "Solstice"`, `title`, `description`, `assignee`, and `project` where it has one                |
| Create Issue from Template | `save_issue` with `team: "Solstice"`, `title`, `assignee`, and `template`; a `description` replaces the template's body |
| Read Issue                 | `get_issue` with its identifier (`S-123`) and `includeRelations: true`, then `list_comments` with `issueId`             |
| Read Images                | `extract_images` with `markdown`, the description or comment that holds them                                            |
| List Issues                | `list_issues` with `team: "Solstice"`, narrowed by `project`, `state`, `label`, or `parentId`                           |
| Find Labels                | `list_issue_labels` with `team: "Solstice"`                                                                             |
| Label Issue                | `save_issue` with `addLabels` or `removeLabels`                                                                         |
| Set Status                 | `save_issue` with `id` and `state`                                                                                      |
| Prioritize Issue           | `save_issue` with `priority`: 1, 2, 3, or 4 for Urgent, High, Medium, or Low                                            |
| Estimate Issue             | `save_issue` with `estimate`: 1, 2, 3, 5, or 8 for XS, S, M, L, or XL                                                   |
| Set Milestone              | `save_issue` with `milestone`                                                                                           |
| Make Sub-Issue             | `save_issue` with `parentId`                                                                                            |
| Block Issue                | `save_issue` with `blockedBy` or `blocks`                                                                               |
| Comment on Issue           | `save_comment` with `issueId` and `body`                                                                                |
| Close Issue                | `save_issue` with `state: "Done"`, `"Canceled"`, or `"Duplicate"` with `duplicateOf`                                    |

## Skills

### `/to-spec`

- It writes the spec into the project's description and creates the project in Planned where none exists.
- It applies no label.

### `/to-tickets`

- It reads the spec from the project.
- It creates each ticket as an issue in that project, blockers first, and never as a sub-issue.
- It sets blocking edges with `blockedBy`.
- It applies no label.

### `/implement`

- It reads the issue and its comments.
