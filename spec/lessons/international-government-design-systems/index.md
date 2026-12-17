# Lessons from international government design systems

**Summary.** A review on 2026-12-17 of the government design systems in a list the maintainer supplied (United States,
Canada, Australia and two Australian states, France, Italy, the Netherlands, the European Union, Singapore, New Zealand, the
United Arab Emirates and Argentina). Six new themes come from it, built from each system's published package, and a set of
planned items (Phase 95 in [tasks.md](../../../tasks.md)). Earlier decisions are in
[theme](../../theme/index.md#public-sector-design-systems-beyond-the-uk-and-us-adopt-or-decline-2026-10-30-p17-t9).

## Decisions

Each package was downloaded from npm and read as files; nothing was run. Licences are as the package states them that day.

| System                               | Body                                                  | Package read                                | Licence                                                                  | Decision                                                                                                                                 |
| ------------------------------------ | ----------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| U.S. Web Design System               | United States, GSA                                    | `@uswds/uswds` 3.14.0                       | mostly public domain (its LICENSE.md lists the exceptions)               | Already a theme; pinned to 3.14.0                                                                                                        |
| GC Design System                     | Canada                                                | `@cdssnc/gcds-tokens` 2.14.0                | MIT                                                                      | Already a theme; unchanged                                                                                                               |
| Health Infobase Design Manual        | Canada, PHAC                                          | none (guidance site)                        | Government of Canada terms                                               | Guidance, not a theme: ideas below                                                                                                       |
| Health Design System                 | Australia, Department of Health and Aged Care         | `@health.gov.au/health-design-system` 3.3.3 | GPL-3.0                                                                  | Adopt, **published colour values only**: GPL is copyleft, so no code is copied (as for the EC's ECL)                                     |
| Queensland Government Design System  | Australia, Queensland                                 | `@qld-gov-au/qgds-tokens` 3.2.4             | ISC                                                                      | Adopt, its default palette                                                                                                               |
| NSW Design System                    | Australia, New South Wales                            | `nsw-design-system` 3.28.3                  | ISC                                                                      | Adopt                                                                                                                                    |
| Système de Design de l'État (DSFR)   | France                                                | `@gouvfr/dsfr` 1.15.4                       | Etalab 2.0, with terms of use that limit it to the French administration | Still declined (as 2026-10-30); its terms were not re-read in full                                                                       |
| Designers Italia                     | Italy, Department for Digital Transformation and AgID | `design-tokens-italia` 1.4.0                | BSD-3-Clause                                                             | Adopt                                                                                                                                    |
| NL Design System                     | Netherlands                                           | none read                                   | EUPL-1.2                                                                 | Still declined as a theme: an architecture for many organisations' identities, not one look. RIVM publishes no tokens package of its own |
| Europa Web Guide                     | European Commission                                   | none (guidance site)                        | EU reuse policy                                                          | Guidance; the EC's look is already the `european-union-europa-component-library` theme (ECL 5.6.0)                                       |
| Singapore Government Design System   | Singapore, GovTech                                    | `@govtechsg/sgds-web-component` 3.34.0      | MIT                                                                      | Already a theme; re-checked 2026-12-17                                                                                                   |
| New Zealand Government Design System | New Zealand, DIA                                      | `@govtnz/ds` 0.2.2 (2022)                   | MIT                                                                      | Defer: still alpha, its palette page says theming is "being worked on", and the package is a 2022 GOV.UK-based alpha                     |
| AEGOV Design System                  | United Arab Emirates, TDRA                            | `@aegov/design-system` 3.0.7                | MIT                                                                      | Adopt (recommended first on 2026-11-03); tokens only, not its Tailwind plugin                                                            |
| Poncho                               | Argentina, Secretaría de Innovación                   | `ar-poncho` 2.1.85                          | MIT                                                                      | Adopt: the first Spanish-speaking public-sector theme                                                                                    |

The six new themes: `australia-health-design-system`, `australia-queensland-government-design-system`,
`australia-new-south-wales-design-system`, `italy-designers-italia`, `united-arab-emirates-aegov-design-system` and
`argentina-poncho`. Each names its upstream and disclaims affiliation, uses no logo, crest, coat of arms or Marianne, and
names its font without shipping it (`themes/fonts.tsv`).

### Values used

| Theme            | Primary                | Secondary              | Text      | Font named             |
| ---------------- | ---------------------- | ---------------------- | --------- | ---------------------- |
| Australia Health | `#072e7e` primary blue | `#007680` teal         | `#313131` | Public Sans, Open Sans |
| Queensland       | `#09549f` brand first  | `#05325f` brand second | `#232323` | Noto Sans              |
| NSW              | `#002664` blue-01      | `#146cfd` blue-02      | `#22272b` | Public Sans            |
| Italy            | `#0066cc` blue-40      | `#5c6f82` slate-44     | `#1a1a1a` | Titillium Web          |
| UAE              | `#92722a` aegold-600   | `#b2550a` camel-700    | `#0e0f12` | Alexandria, Roboto     |
| Argentina        | `#0767a7` enlace       | `#232d4f` azul         | `#141414` | Montserrat             |

Where a system's own status colour fails 4.5:1 with its text, the theme takes the system's own darker step of the same hue
(Queensland's information, success and error use the "darker" reserved colours).

## Ideas for Lily

1. **An Acknowledgement of Country pattern** (P95-T2). Australian government sites (NSW, Queensland, federal health) open or
   close with an Acknowledgement of Country, and NSW ships an Aboriginal palette. A composition recipe (a labelled
   `<aside>` with consumer-supplied text, the nation's name in its own language with `lang`), not a component: the
   catalog is held at 674.
2. **A Te Reo Māori label pack** (P95-T3). New Zealand services are bilingual in English and Māori; `shared/label-packs`
   has no `mi`. Add `mi-001` as an unreviewed draft, and ask for a native-speaker review.
3. **A regional-law accessibility map** (P95-T4). Each system names its own law or standard: RGAA 4.1 (France), EN 301 549 and
   the Web Accessibility Directive (EU), Section 508 (US), the Accessible Canada Act and the Standard on Web Accessibility
   (Canada), the Disability Discrimination Act and DTA guidance (Australia), Legge Stanca and AgID guidelines (Italy), Ley
   26.653 (Argentina). One table in [spec/accessibility](../../accessibility/index.md) mapping each to WCAG 2.2, so an adopter
   in any of these countries sees what Lily's AAA target covers and what (an accessibility statement, a feedback route) stays
   theirs.
4. **An accessibility statement recipe** (P95-T5). The EU directive, Italy (AgID's "dichiarazione di accessibilità") and the
   UK require a published statement; Lily could ship a page recipe with the required headings, its words supplied by the
   adopter.
5. **Health data dashboards** (P95-T6). Canada's Guidelines for health data and dashboards ask for a plain-language
   summary, the data's source and date, notes on methods and suppression, and a table for every chart. Lily's chart pattern
   already has the table; add a recipe for the "about the data" block (source, last updated with `<time>`, methodology link)
   under every chart.
6. **A low-bandwidth budget** (P95-T7). Poncho is built for slow mobile connections and ships a small `ponchito.css`. Record
   each theme's transferred size, with a budget, in `bin/check-package-sizes`' style, and document that a theme is one
   stylesheet with no fonts or images.
7. **High-contrast variants of public-sector themes** (later). Queensland ships a high-contrast palette beside its default;
   Lily has generic `light-high-contrast` and `dark-high-contrast` themes only.

## References

- [AEGOV Design System](https://designsystem.gov.ae/) and [TDRA-ae/aegov-dls](https://github.com/TDRA-ae/aegov-dls)
- [Designers Italia](https://designers.italia.it/) and [italia/design-tokens-italia](https://github.com/italia/design-tokens-italia)
- [Poncho](https://argob.github.io/poncho/) and [argob/poncho](https://github.com/argob/poncho)
- [NSW Design System](https://designsystem.nsw.gov.au/) and [NSWGTP/nsw-design-system](https://github.com/NSWGTP/nsw-design-system)
- [Queensland Government Design System](https://www.designsystem.qld.gov.au/) and [qld-gov-au/qgds-tokens](https://github.com/qld-gov-au/qgds-tokens)
- [Health Design System](https://designsystem.health.gov.au/) and [healthgovau/health-design-system](https://github.com/healthgovau/health-design-system)
- [Health Infobase Design Manual](https://health-infobase.canada.ca/design-manual/) and [Guidelines for health data and dashboards](https://health-infobase.canada.ca/dashboard-guidelines/)
- [Europa Web Guide, accessibility](https://commission.europa.eu/resources/europa-web-guide/design-content-and-development/accessibility/what-accessibility_en)
- [New Zealand Government Design System (alpha)](https://design-system-alpha.digital.govt.nz/)
- [NL Design System](https://nldesignsystem.nl/)
