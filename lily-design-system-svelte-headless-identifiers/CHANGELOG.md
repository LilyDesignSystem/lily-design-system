# Changelog — @lilydesignsystem/svelte-headless-identifiers

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the package follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.4.1 — 2026-12-24

- **Fixed (accessibility):** the space between a view's hidden label and its number is a no-break space. Orca drops a plain one, and read the two as one word (tasks.md P96-T41).

## 0.4.0 — 2026-12-16

- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.3.0 — 2026-11-23

- **Added:** `validateNationalIdentifier` and the per-identifier check-digit validators (documented algorithms only), returning `{ valid }` or `{ valid: false, reason }`; a non-string is a `TypeError`. Pickers: none.

## 0.2.0 — 2026-11-18

- Twelve more national identifier types, 24 components (188 in all, 94 types): Peru's Documento Nacional de
  Identidad, the Dominican Republic's Cédula de Identidad y Electoral, Costa Rica's Cédula de Identidad, Guatemala's
  Código Único de Identificación, Mauritius's National Identity Card number, the Ghana Card PIN, Ethiopia's Fayda
  Identification Number, Sri Lanka's and Bangladesh's National Identity Card numbers, Kazakhstan's Individual
  Identification Number, Uzbekistan's JShShIR and the Emirates ID number. Each documents its format and, where one is
  published, its check-digit algorithm; where none is published the docs say so.

## 0.1.0 — 2026-11-18

- First release: the 164 national personal identifier components of the Lily Design System catalog for Svelte 5, an
  `-input` and a `-view` for each of 82 identifier types across more than 50 countries, moved here unchanged from
  `@lilydesignsystem/svelte-headless` 0.10.0 (spec/headless-identifiers). No dependency on `@lilydesignsystem/svelte-headless`.
