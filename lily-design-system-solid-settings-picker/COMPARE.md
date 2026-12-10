<!-- Synced from the canonical repository by bin/sync-special-files.
     Do not edit here; edit the root copy and re-run the script.
     Canonical: https://github.com/LilyDesignSystem/lily-design-system/blob/main/COMPARE.md -->

# Comparisons

How Lily Design System™ relates to the other systems in its neighbourhood, what
it does that they do not, and — more usefully — what they do that it does not.

The per-component matrix lives in [compare/index.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/compare/index.md),
generated from [compare/compare.tsv](https://github.com/LilyDesignSystem/lily-design-system/blob/main/compare/compare.tsv): 429
component rows across 23 systems (`bin/generate-comparisons` writes the matrix and prints the counts below).

Comparing Lily's own frameworks with each other (package, versions, coverage, helpers): see
[docs/framework-comparison.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/framework-comparison.md).

## Read the matrix carefully

The matrix answers one question per cell: _does this system ship a component that
matches this Lily row?_ The rows are Lily's catalog, so **Lily scores 429/429 by
construction**. That is a property of how the table was built, not evidence of
superiority, and anyone using this table to evaluate Lily should discount it
accordingly.

| System           | Rows matched (of 429)                          |
| ---------------- | ---------------------------------------------- |
| Lily             | 429 _(tautological — see above)_               |
| DaisyUI          | 194                                            |
| Flowbite         | 188                                            |
| Ant Design       | 187                                            |
| shadcn/ui        | 152                                            |
| Adobe Spectrum   | 152                                            |
| ONS Digital      | 143                                            |
| IBM Carbon       | 131                                            |
| React Aria       | 128 _(added 2026-10-29)_                       |
| Ark UI           | 126                                            |
| USWDS            | 123                                            |
| Web Awesome      | 118 _(added 2026-10-29; free components only)_ |
| Wonderflow Wanda | 110                                            |
| Skeleton         | 103                                            |
| Bits UI          | 102                                            |
| NHS UK           | 95                                             |
| Melt UI          | 80                                             |
| GOV.UK           | 77                                             |
| Base UI          | 71 _(added 2026-10-29)_                        |
| Radix            | 59 _(added 2026-10-29)_                        |
| DHCW             | 53 _(added 2026-10-28)_                        |
| Mozilla Protocol | 30                                             |
| 18F              | not surveyed                                   |

The honest reading: a mature system with 100–200 components has usually earned
each one through production use. Lily has more entries; it has not yet had the
same feedback.

## Where Lily is genuinely different

Four things, and only these four are worth claiming.

**1. One catalog, ten web frameworks, one class contract.**
The same slug, the same PascalCase name, the same HTML element, the same ARIA and
keyboard contract, and the same kebab-case class hook, in HTML, Svelte, React,
Vue, Angular, Blazor, Nunjucks, Web Components, Solid, and Alpine.js (as annotated
snippets and one plugin). An organisation running React on one product
and Blazor on another can share a single stylesheet and a single set of component
docs.

Range alone is not the difference. Ark UI covers React, Solid, Vue and Svelte,
and Web Awesome's custom elements work in any framework that renders HTML. What
differs is that Lily's components are framework-native rather than wrapped custom
elements: each framework gets its own component, with no shadow DOM between your
stylesheet and the markup; the Nunjucks and Blazor versions render on the server
and need no client-side hydration; and one class contract holds across all of
them. Nothing else in the table includes Blazor or Nunjucks.

**2. Headless _and_ fully worked examples.**
Most systems pick one side. Radix, Base UI, React Aria, Bits, Melt, and Ark ship behaviour and leave
you the visuals. DaisyUI, Flowbite, Ant, Carbon, and Spectrum ship the visuals
and their opinions with them. Lily ships an unstyled layer with zero CSS, plus
nine complete styled web applications (and native Swift and .NET MAUI examples)
and 65 theme stylesheets, so you can see the
end state before adopting the primitives.

**3. Internationalisation as a hard rule, not a feature.**
No component contains a user-facing string. Every label, error, and announcement
is a prop; locale-aware components take the locale rather than picking one; plural
and gender logic belongs to the consumer. Most component libraries ship English
defaults and a translation mechanism bolted on afterwards.

**4. Public-sector reference coverage.**
65 themes covering NHS England, Scotland and Wales in patient and practitioner
variants, GOV.UK GDS, and USWDS, plus 188 national personal identifier components
across 77 countries with normalization and validation. Nothing else in the table
addresses this, and it is the one area where Lily's breadth is not just breadth.

## Where the alternatives are stronger

Written for someone deciding, not someone already convinced.

| If you need                                            | Use                                                             | Because                                                                                                                                                                                                                                                        |
| ------------------------------------------------------ | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production-proven behaviour with years of edge cases   | **Radix**, **Base UI**, **Ark UI**, **Bits UI**, **React Aria** | Lily is new. Their combobox has met more browsers, screen readers, and users than Lily's has                                                                                                                                                                   |
| To ship a good-looking app this week                   | **DaisyUI**, **Flowbite**, **shadcn/ui**, **Skeleton**          | They hand you the design. Lily deliberately does not                                                                                                                                                                                                           |
| A design language your team can adopt wholesale        | **IBM Carbon**, **Adobe Spectrum**, **Ant Design**              | Full token systems, Figma kits, and design guidance. Lily's `themes/` are references, not a language                                                                                                                                                           |
| Actual GOV.UK or NHS compliance                        | **govuk-frontend**, **nhsuk-frontend**                          | Those are the real thing, maintained by the organisations, and audited. Lily's themes take _visual reference_ from them and carry no endorsement                                                                                                               |
| A vendor relationship, SLA, or support contract        | any commercial system                                           | Lily is one unpaid person; see [MAINTAINERS.md](MAINTAINERS.md)                                                                                                                                                                                                |
| An audited accessibility conformance statement or VPAT | **Carbon**, **Spectrum**, **USWDS**                             | Lily _targets_ WCAG 2.2 AAA and publishes a self-assessed ACR ([docs/accessibility-conformance-report.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/accessibility-conformance-report.md)). It has never been independently audited |
| Copy-paste ownership of the source                     | **shadcn/ui**                                                   | Its model is deliberate and excellent. Lily supports copying too, but shadcn's tooling for it is better                                                                                                                                                        |

## Honest limitations

- **New, and one maintainer.** First commit 2025-08-09. See
  [MAINTAINERS.md](MAINTAINERS.md) for what that means in practice.
- **Not every helper or native package is on a registry yet** (all ten web
  headless libraries are published on npm/NuGet; the six Alpine helpers and
  .NET MAUI packages remain unpublished). See [INSTALL.md](INSTALL.md).
- **Breadth outruns depth.** 674 components is more surface than one person plus
  machine gates can exercise the way production does. Point-in-time verification
  snapshots are labelled as such in [spec/index.md](spec/index.md) §11.4.
- **No design tooling.** No Figma library, no token pipeline, no design-to-code
  workflow. Systems in the table that have those, have a real advantage.
- **No audit.** Automated axe-core baselines are not an accessibility audit, and
  Lily has shipped green suites over real defects — see
  [AI_STATEMENT.md](AI_STATEMENT.md) §12.
- **Small ecosystem.** No plugins, no third-party themes, no community.

## When Lily is the right choice

- You run more than one framework and want one contract across them.
- You have a designer or a brand and want components that impose nothing.
- You are building for the public sector, or against a public-sector visual
  reference.
- Internationalisation is a requirement rather than a later phase.
- You would rather copy components into your repository than depend on a package.

## When it is not

- You need it to be proven. It is not yet.
- You want the design decided for you.
- You need a support contract, an independently audited VPAT, or a vendor.
- You need native-mobile (Swift, Kotlin, .NET MAUI) full-catalog parity today.

## Migrating from a specific system

If you're moving from GOV.UK Frontend or NHS.UK frontend rather than
comparing in the abstract, the slug-mapping guides are more useful than
this page: [docs/migrating/govuk.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/migrating/govuk.md) and
[docs/migrating/nhs-uk.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/migrating/nhs-uk.md).

## Sources

The full list of systems Lily studies is in
[AGENTS/citations.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/citations.md); the reference relationship with NHS UK
is in [AGENTS/nhs-uk-design-system-references.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/nhs-uk-design-system-references.md);
adaptation notes for the editorial and scrollytelling components are in
[spec/citations/index.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/citations/index.md).

Lily is not affiliated with, endorsed by, or connected to any system named on this
page. All marks belong to their respective owners.

---

Lily™ and Lily Design System™ are trademarks.
