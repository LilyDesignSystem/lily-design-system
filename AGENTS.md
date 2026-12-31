# Lily Design System™

The living specification is the [spec/](spec/index.md) directory
(entry point [spec/index.md](spec/index.md), one `spec/{topic}/index.md` per topic).

## Binding rules (auto-loaded into AI coding context)

@AGENTS/headless.md
@AGENTS/accessibility.md
@AGENTS/internationalization.md
@AGENTS/theme.md
@AGENTS/responsive.md
@AGENTS/visual-identity.md
@AGENTS/components.md
@AGENTS/examples.md

## On-demand reference docs (read when working in that area)

These larger inventories and references are intentionally linked rather than
`@`-imported on every turn to keep default session context under 60 KB (`bin/test` checks it):

- [spec/index.md](spec/index.md) — living specification, catalog status, and topic index
- [AGENTS/lily.md](AGENTS/lily.md) — monorepo directory map and subproject inventory
- [AGENTS/tools.md](AGENTS/tools.md) — `bin/` CLI tools, CI checks, and release commands
- [AGENTS/compositions.md](AGENTS/compositions.md) — charts, whole-card and whole-item links, mobile navigation, administration screens
- [AGENTS/citations.md](AGENTS/citations.md) and [AGENTS/nhs-uk-design-system-references.md](AGENTS/nhs-uk-design-system-references.md) — the design systems Lily learns from
- [AGENTS/helpers.md](AGENTS/helpers.md) — helper package architecture and picker contracts

---

Lily™ and Lily Design System™ are trademarks.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
