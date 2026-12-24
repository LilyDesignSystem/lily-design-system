# Changelog — LilyDesignSystem.Blazor.Headless.Identifiers

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.3.1 — 2026-12-24

- **Fixed (accessibility):** the space between a view's hidden label and its number is a no-break space. Orca drops a plain one, and read the two as one word (tasks.md P96-T41).

## 0.3.0 — 2026-12-16

- Released to NuGet with the changes made in `lily-design-system-blazor-headless-identifiers/` since 0.2.1; see the monorepo history for this directory.

## 0.2.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.2.0 — 2026-11-18

- Twelve more national identifier types, 24 components (188 in all, 94 types): Peru's Documento Nacional de
  Identidad, the Dominican Republic's Cédula de Identidad y Electoral, Costa Rica's Cédula de Identidad, Guatemala's
  Código Único de Identificación, Mauritius's National Identity Card number, the Ghana Card PIN, Ethiopia's Fayda
  Identification Number, Sri Lanka's and Bangladesh's National Identity Card numbers, Kazakhstan's Individual
  Identification Number, Uzbekistan's JShShIR and the Emirates ID number. Each documents its format and, where one is
  published, its check-digit algorithm; where none is published the docs say so.

## 0.1.0 — 2026-11-18

- First release: the 164 national personal identifier components of the Lily Design System catalog for Blazor, an
  `-input` and a `-view` for each of 82 identifier types across more than 50 countries, moved here unchanged from
  `LilyDesignSystem.Blazor.Headless` 0.10.0 (spec/headless-identifiers). It depends on `LilyDesignSystem.Blazor.Headless`,
  whose `ValueInputBase` every identifier input extends.
