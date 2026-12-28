# Lily Design System™ — Alpine.js Headless Skill

@AGENTS/lily.md
@AGENTS/theme.md
@AGENTS/responsive.md
@AGENTS/components.md
@AGENTS/accessibility.md
@AGENTS/internationalization.md
@AGENTS/headless.md
@AGENTS/helpers.md
@AGENTS/examples.md
@AGENTS/citations.md
@AGENTS/nhs-uk-design-system-references.md

## Metadata

- **Package**: lily-design-system-alpine-headless-skill
- **Version**: 0.1.0
- **Created**: 2026-10-21
- **License**: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B or contact us for more
- **Contact**: Joel Parker Henderson (joel@joelparkerhenderson.com)

## Overview

A Claude Skill explaining how to consume
[`@lilydesignsystem/alpine-headless`](../lily-design-system-alpine-headless/),
the Alpine.js implementation of Lily's canonical catalog: 486 of its 674
components as snippets (the 188 national identifiers are a separate package), the interactive ones with hand-written `Alpine.data`
behaviour, and the six Alpine helpers and the example app built on it. It ships no components of its own.

## Rules

- Keep every claim scoped to what the Alpine package's `spec/index.md` says is
  built. Do not imply Alpine pickers, `picker-bar` or `filter`.
- When the package's component count, behaviour list or events change,
  update `SKILL.md` in the same change.
