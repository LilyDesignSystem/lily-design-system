# Changelog — @lilydesignsystem/angular-headless-identifiers

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.5.1 — 2026-12-24

- **Fixed (accessibility):** the space between a view's hidden label and its number is a no-break space. Orca drops a plain one, and read the two as one word (tasks.md P96-T41).

## 0.5.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-angular-headless-identifiers/` since 0.4.0; see the monorepo history for this directory.

## 0.4.0 — 2026-11-23

- **Added:** `validateNationalIdentifier` and the per-identifier check-digit validators (documented algorithms only), returning `{ valid }` or `{ valid: false, reason }`; a non-string is a `TypeError`. Pickers: none.

## 0.3.0 — 2026-11-18

- **Added:** an `id` input on every input component (every identifier input), bound to the inner `<input>`; the host carries no id. `<lily-field inputId>` around an identifier input with the same `id` now labels the input (P38-T3). Before, an id stayed on the host, which cannot be
  labelled.

## 0.2.0 — 2026-11-18

- Twelve more national identifier types, 24 components (188 in all, 94 types): Peru's Documento Nacional de
  Identidad, the Dominican Republic's Cédula de Identidad y Electoral, Costa Rica's Cédula de Identidad, Guatemala's
  Código Único de Identificación, Mauritius's National Identity Card number, the Ghana Card PIN, Ethiopia's Fayda
  Identification Number, Sri Lanka's and Bangladesh's National Identity Card numbers, Kazakhstan's Individual
  Identification Number, Uzbekistan's JShShIR and the Emirates ID number. Each documents its format and, where one is
  published, its check-digit algorithm; where none is published the docs say so.

## 0.1.0 — 2026-11-18

- First release: the 164 national personal identifier components of the Lily Design System catalog for Angular, an
  `-input` and a `-view` for each of 82 identifier types across more than 50 countries, moved here unchanged from
  `@lilydesignsystem/angular-headless` 0.11.0 (spec/headless-identifiers). No dependency on `@lilydesignsystem/angular-headless`.
