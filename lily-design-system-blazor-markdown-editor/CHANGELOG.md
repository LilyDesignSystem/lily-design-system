# Changelog — LilyDesignSystem.Blazor.MarkdownEditor

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## 0.3.0 — 2026-12-31

- **Fixed: works under a Content Security Policy without `'unsafe-eval'`** (tasks.md P108-T1). The browser code is now a script
  file of the package, `_content/LilyDesignSystem.Blazor.MarkdownEditor/MarkdownEditor.razor.js`, instead of text run through `eval`,
  which such a policy stopped. Your app must serve static web assets, as the Blazor templates do. A script that cannot be loaded,
  or that fails, now raises a `JSException` instead of being ignored.
- A tool used after the browser has gone changes nothing, whichever step the page was lost at.

## 0.2.1 — 2026-12-27

- **Fixed:** Modified toolbar navigation keys remain available to the browser.

- **Fixed:** under Blazor Server, a circuit that drops while a tool runs is no longer an unhandled error (tasks.md P99-T12).

## 0.2.0 — 2026-12-16

- Released to NuGet with the changes made in `lily-design-system-blazor-markdown-editor/` since 0.1.1; see the monorepo history for this directory.

## 0.1.1 — 2026-11-24

- Built for .NET 11, with the other 22 Blazor packages.

## Earlier versions

0.1.0: recorded only in the monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md), not here.

---

Lily™ and Lily Design System™ are trademarks.
