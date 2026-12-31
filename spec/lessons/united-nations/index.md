# Lessons from the United Nations design guidance

**Summary.** A review on 2026-12-17 of four United Nations sources the maintainer named: the UN Editorial Manual style guide,
the UN web guidelines' design page, the UNDP Design System and its Figma file. Only the UNDP Design System could be read, from
its npm package. Lily gains a `united-nations` theme from UNDP's published tokens, and seven planned items (Phase 95 in
[tasks.md](../../../tasks.md)).

## What was read, and what was not

| Source                                                                                                    | Result                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [UN style guide](https://www.un.org/styleguide/)                                                          | Not read: the server refused automated reading (HTTP 403).                                                                                                                                      |
| [UN web guidelines, design](https://www.un.org/en/webguidelines/design.shtml)                             | Not read: HTTP 403, as above.                                                                                                                                                                   |
| [UNDP Design System (Storybook)](https://design.undp.org/?path=/docs/getting-started-intro--docs)         | The page renders in the browser only; its text is not in the HTML. Read instead from the package below.                                                                                         |
| [UNDP Design System (Figma)](https://www.figma.com/community/file/1128400672549109458/undp-design-system) | Not read: HTTP 403.                                                                                                                                                                             |
| [`@undp/design-system` 2.1.0](https://www.npmjs.com/package/@undp/design-system) (npm, 2026-12-15)        | Read: README, licence, `docs/css` custom properties, `figma-tokens/input/tokens.json`, the Storybook sources and `docs/component-metadata.json`. Downloaded and read as files; nothing was run. |

So everything below about the UN Secretariat's own web guidance is **unknown**, not absent. A maintainer reading the two un.org
pages in a browser should check the theme's colours against them, and record UN blue if the guidelines give it.

## The UNDP Design System

- **Who and what.** The United Nations Development Programme's system "to create unified user interfaces for UNDP"
  (README). MIT licence, copyright UNDP 2021 to 2023. Storybook documentation, Figma tokens synced to code, a starter template,
  and a separate assets package (`@undp/design-system-assets`) on a CDN.
- **Size.** 95 components in `docs/component-metadata.json`: 93 stable, 2 deprecated, none draft or beta. Atoms, molecules,
  organisms, templates and patterns (atomic design), with many content blocks for a publishing site: publication, download,
  country, stats and author cards, a page hero, a language switcher, a Sustainable Development Goals (SDG) chooser and modal.
- **Colour.** Blue `#006EB5` (blue-600) and `#1F5A95` (blue-700), greys from `#FAFAFA` to `#232E3D`, yellow, red, green
  and azure in three steps each, and the 17 official SDG colours with hover tints (`--undpds-sdg-*`).
- **Type.** Proxima Nova and Söhne Breit for Latin and Cyrillic, UNBangla for Bengali, and a Noto Sans family per script
  (Arabic, Myanmar, Simplified Chinese, Japanese, Georgian, Khmer, Korean, Thai), chosen by the page's `lang`. Proxima Nova and
  Söhne Breit are commercial typefaces; the package ships Proxima Nova webfont files inside an MIT package, which does not make
  the font MIT. Lily names it and never ships it.
- **Accessibility.** "All components follow the WCAG 2.1 AA standards" (Foundation/Accessibility). Lily targets WCAG 2.2 AAA.
- **Right to left.** A right-to-left country homepage template, and right-to-left rules in several card styles.

## Assessment

UNDP is one programme, not the UN as a whole, but it is the only open, licensed design system in the UN family that could be
read. The two un.org pages are the Secretariat's, and may set different colours (the UN emblem's blue is widely cited, but was
not verified here). The theme therefore follows UNDP's published values, says so in its provenance header, and is named
`united-nations` as the maintainer asked, with the gap recorded. Lily's existing rules already cover the main risk:
**never the UN emblem**. The emblem and the name are restricted by General Assembly resolution 92(I) (1946), as commonly
cited; that was not read here either, and Lily ships no marks in any theme ([visual-identity](../../visual-identity/index.md)).

Lily already exceeds UNDP on accessibility (AAA target, gated contrast) and on writing systems: Lily's pinned "Writing
systems" section chooses a font per `lang` for the same scripts UNDP lists, plus the Indic scripts, Hebrew, Lao and others.

## Ideas for Lily

1. **`united-nations` theme** (done 2026-12-17, P95-T1): UNDP blue `#006EB5` primary, `#1F5A95` secondary, the greys and
   status colours above; every pair at least 4.5:1.
2. **Sustainable Development Goals colours as a documented palette** (P95-T8; [written](../../../docs/patterns/sustainable-development-goals-colours/index.md)): the 17 SDG colours are a public, widely used
   categorical palette. Record them as a chart palette recipe, with the contrast each needs for text (several fail 4.5:1 with
   white), never as colour-only meaning.
3. **The six official UN languages in every label pack** (P95-T9): Arabic, Chinese, English, French, Russian and Spanish are
   all in `shared/label-packs` already (`ar-001`, `zh-001`, `en-001`, `fr-001`, `ru-001`, `es-001`), all but English
   unreviewed drafts; ask a native speaker to review these six first, because one UN adopter would need all six.
4. **A language switcher that names each language in itself** (P95-T10): UNDP ships a language switcher; Lily's
   `locale-picker` should be checked to show endonyms (`العربية`, `中文`, `Русский`) with `lang` on each option, so a
   screen reader pronounces each in its own language (WCAG 3.1.2).
5. **Publication and download cards as compositions** (P95-T11): UNDP's publication card and download card (file type,
   size, language) are a common need for public bodies. Write them as recipes on `card`, with the whole-card link pattern
   and the file's language and size in text; no new components (the catalog is held at 674).
6. **A right-to-left page in the theme sweep** (P95-T12): UNDP has a right-to-left template; Lily's themes use logical
   properties but no sweep loads a whole page with `dir="rtl"` in each theme. Add one Arabic page to the responsive sweep.
7. **Read the two un.org pages by hand** (P95-T13): a maintainer opens them in a browser, records UN blue and the web
   guidelines' accessibility and multilingual rules, and re-baselines the theme if they differ.

## Not adopted

- The UN emblem, the UNDP logo, Proxima Nova, Söhne Breit and UNBangla (marks and restricted or unverified fonts).
- UNDP's parallax cards and image-reveal effects: animated decoration, which Lily leaves to the consumer.
- A separate theme per UN agency: one theme from the one open system, until another agency publishes tokens.
