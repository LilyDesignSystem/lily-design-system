# Lessons from the DHCW Design System

## Source review, 2026-11-26

**Start by testing what a contributor can copy.** DHCW renders the Nunjucks printed on its documentation pages and compares the result with the example people see. Applying that idea to one Lily page exposed an empty error summary with a broken accessible-name reference. A second opportunity is a session-expiry example that tells the user whether an extension actually succeeded. [Lily backlog, Phase 58](../../../tasks-archive.md#phase-58--dhcw-design-system-source-review-2026-11-26)

The public source at `d7f697b` identifies the package as `dhcw-design-system` **0.1.113**. Its README counts 42 components and describes Sass, Nunjucks and JavaScript release artifacts. The October assessment below counted 28 on the private-beta site. The November Sass source confirms the four link roles Lily adopted in October, including hover `#7C2855` and visited `#330072`. Keep the existing Wales theme decision. The [prototype kit](../dhcw-prototype-kit/index.md) is a separate consumer, locked to 0.1.105. This review inspected the package manifest, tokens, macros, behaviour script and selected tests. The upstream suite was not run. [Release manifest](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/blob/d7f697b4ef8ca536f524f7c8074bdf4419b5aa0b/package.json) · [Release README](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/blob/d7f697b4ef8ca536f524f7c8074bdf4419b5aa0b/README.md) · [Colour tokens](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/blob/d7f697b4ef8ca536f524f7c8074bdf4419b5aa0b/src/tokens/_colours.scss)

### P58-T1 · Make the documented error summary work when copied

DHCW tests both live-example versus HTML-sample parity and rendered-macro versus HTML-sample parity. A recorded exception fails once it starts matching, prompting its removal. DHCW’s comparison ignores IDs, link destinations and several ARIA relationships. Two versions can therefore match while both point to a missing field. [Parity test](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/blob/d7f697b4ef8ca536f524f7c8074bdf4419b5aa0b/specs/tests/markup/example-code-parity.test.js) · [Comparison rules](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/blob/d7f697b4ef8ca536f524f7c8074bdf4419b5aa0b/specs/tests/support/doc-code-samples.js) · [Exceptions at this revision](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/blob/d7f697b4ef8ca536f524f7c8074bdf4419b5aa0b/specs/tests/markup/example-code-parity.known.json)

I rendered the exact Nunjucks usage block in Lily’s package guide through Lily’s test environment. The resulting alert had zero links. Its `aria-labelledby="error-summary-title"` referenced a heading absent from the document. The Eleventy page’s live examples do supply a title and error links, while its generated Usage block displays component-tag syntax. A maintainer can fix both copy paths with a runnable macro example and two labelled fields. Test the snippet as published, resolve the heading and both link targets, and follow a link to its field. Limit the first check to this component before generalising the generator. [Package usage](../../../lily-design-system-nunjucks-headless/components/error-summary/index.md) · [Macro](../../../lily-design-system-nunjucks-headless/components/error-summary/macro.njk) · [Eleventy demo](../../../lily-design-system-nunjucks-eleventy-examples/src/components/error-summary.njk) · [Render helper](../../../lily-design-system-nunjucks-headless/test/render.js)

### P58-T2 · Show what happens when a session extension fails

DHCW visually updates a timeout countdown each second and puts a message in a separate polite live region every 15 ticks. Its dismiss handler stops the timer and closes the dialog. It makes no renewal request. Its timer also stops at zero before rewriting the visible countdown. A Lily example should show how the user learns whether the server actually renewed the session. [Timeout macro](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/blob/d7f697b4ef8ca536f524f7c8074bdf4419b5aa0b/src/components/timeout/macro.njk) · [Countdown and dismiss handler](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/blob/d7f697b4ef8ca536f524f7c8074bdf4419b5aa0b/dist/nhsw-behaviours.js#L136-L166)

Lily’s Svelte implementation accepts `open`, `label` and child content. Its contract also lists `remainingSeconds`, `onExtend` and `onSignOut`, which the implementation leaves to the consumer. Align the contract with the actual API and add one example with a simulated service response. Keep the warning available while renewal is pending, preserve entered work and return focus on success, and make rejection or expiry explicit. Let the example supply the countdown words, with a separate, less frequent announcement. A controllable clock and delayed response should cover success, rejection, expiry and a late success after expiry. Listening with a screen reader is a separate check from observing live-region mutations. [Lily contract](../../../components/timeout-dialog/AGENTS.md) · [Svelte implementation](../../../lily-design-system-svelte-headless/components/TimeoutDialog/TimeoutDialog.svelte)

## October 2026 site review

Eight improvements to Lily, plus a list of what is not adopted, proposed 2026-10-28 from a review of the
[DHCW Design System](https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/) (Digital Health and Care
Wales). It is a **private beta** (its "What's new" announces the private beta release of 23 October 2026) of 28 components,
nine design principles, a type scale, a colour page, page templates and an accessibility statement. It uses an `nhsw-`
class prefix, Sass tokens named `$nhswales-*`, and ships every component as HTML plus a Nunjucks macro.

This is the second DHCW source Lily has read. The earlier one, the `nhsw-component-library` repository, is what the two
Wales themes track today (see [theme](../../theme/index.md) and the themes' "Upstream tracked" lines). The new site publishes
**different link colours** from that baseline (item 1), which is the most concrete finding. All eight items were implemented on
2026-10-28; see Decisions and Implementation status below.

## Scope

### In scope

The eight items below, each with a deliverable, a source of truth and a check.

### Explicitly out of scope

- Copying DHCW's class names or Sass tokens: Lily's classes are kebab-case with no brand prefix
  ([examples](../../examples/index.md)), and its tokens are DTCG JSON.
- DHCW's Figma prototypes and its "Prototyping Kit" (in development; the site says so).
- Catalog parity: DHCW has 28 components, Lily 583 (582 when reviewed). The catalog-gap table below lists only where DHCW has something Lily
  lacks.

## Limits of the review

Read: the home page, the design principles, the Styles index and its colours, typography, layout and icons pages, the
page-templates page, the component index, the start-prototyping page, the site map, the accessibility statement, and the
tag, header, date input, buttons, site navigation, summary list, cards and warning callout pages. **Not read:** the other
twenty components, the Figma page, the contact page, and any source repository or package: the site links to none, and
names no npm package, version or repository for its code, but its terms of use say the code is under the MIT licence (its content is under the [United Kingdom (UK) Open Government License (OGL) version 3 for Public Sector Information](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)). The pages
were fetched through a summarising reader, so markup quoted below is as that reader returned it; check the live page
before copying any of it. Contrast ratios in this topic are computed here from the published hex values, not taken from
DHCW.

The site has errors of its own, not repeated in the items: its tag page says the colour pairs meet "WCAG 2.2 1.4.3
(Contrast Enhanced)" (1.4.3 is Minimum; Enhanced is 1.4.6); its colours page lists `$nhswales-primary-button` twice with
two values (`#364A73`, `#1B365D`); its action-link description is copied from Buttons; its cards page describes three
cards per row on desktop but uses a `one-half` column class; its header example carries an inline
`onsubmit="return false;"`.

## What Lily already matches

| DHCW says                                                                                   | Lily today                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navy `#1B365D` primary, gold `#AA8630` rail, yellow `#FFEB3B` focus with a dark bar         | Both Wales themes; gold stays a rail colour, 3.41:1 on white.                                                                                                                            |
| An 11-colour tag palette (`white`, `grey`, `aqua-green`, `blue`, … `dhcw-blue`)             | The Wales themes carry `data-tone` for 12 tones, including `navy` and `on-dark`.                                                                                                         |
| Skip link, breadcrumbs, back link, action link, summary list, inset text, details, expander | All in the catalog.                                                                                                                                                                      |
| Summary list as a `dl` of key, value and actions                                            | `summary-list` exists; its item is a consumer-filled `li`, so the `dl` shape is the consumer's choice.                                                                                   |
| Principle 4, "Design services in Welsh and English", equal standing                         | Lily's no-hardcoded-strings rule, and a `:lang(cy)` block in both Wales themes ([internationalization](../../internationalization/index.md)).                                            |
| Principle 7, open standards, common components, shared patterns                             | The catalog, the DTCG token source and the public monorepo.                                                                                                                              |
| Never auto-advance between the day, month and year fields; set `autocomplete="bday-*"`      | `date-input` is a fieldset of separate fields and its docs already name `bday-day`, `bday-month` and `bday-year`; its docs do not yet say never to auto-advance between fields (add it). |
| Do not rely on colour alone for a tag; give a text label                                    | [Accessibility](../../accessibility/index.md) "no colour-only meaning".                                                                                                                  |

## The items

### 1. Re-baseline the two Wales themes against the new site

The colours page publishes the link set below. The Wales themes (`united-kingdom-national-health-service-wales-for-patients`
and `-for-practitioners`) carry an older one, from the `nhsw-component-library` source.

| Role    | DHCW site | Wales themes today | Contrast of the site's value on white |
| ------- | --------- | ------------------ | ------------------------------------- |
| Link    | `#005AA8` | NHS Blue `#005EB8` | 6.94:1 (today's: 6.38:1)              |
| Hover   | `#7C2855` | `#003087`          | 9.16:1                                |
| Visited | `#330072` | `#7C2855`          | 15.18:1                               |
| Active  | `#002F5C` | not set            | 13.45:1                               |

So the theme uses the site's _hover_ colour as its _visited_ colour, and has no active colour. Also published: a second
button navy `#364A73` for interrupt pages with a `#1B365D` page background, an "exceptional" button `#F5BB6B` with a
`#554318` shadow (7.04:1 against `#1B365D`), a delete button `#D5281B` (5.06:1 against white, so AA only), page greys
`#F0F4F5` and `#FFFFFF`, and a border grey `#D8DDE0` (1.37:1, a decoration, not a boundary a user must see).

- **Deliverable:** set link, hover, visited and active in both Wales themes to the site's values, through
  `themes/tokens/*.json` and `bin/generate-theme-tokens`; update each theme's "Upstream tracked" line to name this site and
  the 2026-10-23 beta; add `#364A73` and `#F5BB6B` where the theme has an interrupt or `data-variant="exceptional"` button.
- **Decision for a maintainer:** none of the link colours reaches AAA (7:1) for body text, and the delete button is 5.06:1.
  Lily targets AAA. Either keep DHCW's values and record the exception in the theme header (as the gold rail already is), or
  darken them and say so. Recommendation: follow the site for roles, darken only the delete button label background, and
  list both in the header.
- **Check:** `bin/check-theme --contrast` reports the pairs; `bin/generate-theme-tokens --check`; the theme header names the
  source and date.

### 2. An overflow ("More") navigation mode

DHCW's site navigation has an overflow variant: a script measures which links fit, moves the rest into a "More" menu, and
without the script the links simply wrap and the button stays hidden. The menu opens with the keyboard, closes with
Escape, and **pushes the content down instead of covering it**. The toggle carries `aria-expanded`; the "More" item is
`hidden` until needed.

This is the right behaviour for reflow (WCAG 1.4.10): the Nunjucks Eleventy example's header overflowed by 5px at 320px
this month ([stephcraft-lessons](../stephcraft/index.md) item 8) until it was allowed to wrap. Lily has
`navigation-menu`, `menu-bar` and `hamburger-menu`, and none measures its own width.

- **Deliverable:** decide the shape (see open questions), then specify it: progressive enhancement (wrapping is the no-script
  behaviour), `aria-expanded`, Escape, the panel in normal flow, and a `resize`-free implementation (a `ResizeObserver` on
  the list, not a window listener).
- **Check:** unit tests per library for the measure-and-move logic with a stubbed `ResizeObserver`; a Playwright case at
  320px with the script disabled asserting no horizontal overflow.

### 3. A patient banner composition

DHCW's "patient header" is its own section, not the site header: name, date of birth, NHS number, gender and adverse
reactions, `aria-label="Patient details"`, used when a user acts on one patient's record. Lily has `medical-banner` (a
message bar) and the national identifier `-view` components (an NHS number view for England, Wales and others), but nothing
that composes them into a patient identity block.

- **Naming constraint:** Lily's suffix table maps `-header` to `<header>`, which is wrong for this (it is a labelled
  section, not page chrome), so it cannot be `patient-header`. Candidate: `patient-banner`, root `<section>`, a `dl` of
  consumer-supplied items. Confirm the suffix rule before adding it.
- **Rules to carry over:** the label is a required prop (no English); no field is ever truncated or hidden at a narrow width
  (a patient-safety rule: adverse reactions stay visible, so it wraps); the identifier is shown with its `-view` component.
- **Deliverable:** first a documented composition in `medical-banner` and the identifier docs; add the component only if the
  composition proves awkward in the example apps.
- **Check:** if added, `bin/new-component patient-banner` and every count moves together; the sweep's long-string case
  covers it at 320px.

### 4. Summary-card recipe and action-link rules

DHCW wraps a summary list in a card with a title and header actions (`summary-card`). Lily has `card` and `summary-list`; this
is a composition, not a component, and should be written down as one. The rules worth taking:

- Each action's accessible name says what it changes ("Change name", the context in visually hidden text); in Lily the hidden
  text is a consumer-supplied string, never ours.
- Action targets are at least 24 by 24 CSS pixels (2.5.8), or spaced.
- A missing value links to the question that answers it, not to a "Change" link.
- When a user returns through a change link, their earlier answers are pre-filled (3.3.7, redundant entry).
- A card title is short and unique; header actions are about two words each, two or three at most.

**Deliverable:** a "Summary card" composition pattern in `AGENTS/components.md` and `summary-list`'s Advice; the four rules in
`summary-list`'s `AGENTS.md`. **Check:** `bin/check-links`; the example apps' `/settings-page` uses the pattern.

### 5. Focus Not Obscured, for fixed bars

DHCW ships a fixed mobile bottom navigation and tells authors to add a body class so content is not hidden behind it. That
is the failure WCAG 2.2 names Focus Not Obscured (2.4.11, AA): a focused control hidden behind a fixed bar. Lily has fixed
bars (`sticky-promo-banner` top and bottom, and any theme that fixes a header), yet 2.4.11 is cited in one topic only
(`bootstrap-lessons`) and nowhere in [accessibility](../../accessibility/index.md) or `AGENTS/accessibility.md`, and none of
the 63 themes sets `scroll-padding`.

- **Deliverable:** add 2.4.11 to the accessibility rules; a shared theme section with `scroll-padding-block` equal to the
  fixed bars' height, driven by a custom property the fixed component sets; the rule that a fixed bar never covers the focused
  element.
- **Check:** a Playwright case per example app: tab to the last link of a long page with a fixed bar present and assert its
  bounding box is not under the bar.

### 6. A text-expansion sweep, for Welsh and every other language

DHCW's first principle for language is equal standing for Welsh and English, yet the site gives **no layout guidance for
it**: no text-expansion allowance, no language toggle on the header page, and an accessibility statement that does not
mention Welsh. This is the same gap the earlier review found. Welsh runs about 20 to 30 percent longer than English, and
nothing tests for it.

- **Deliverable:** a pseudo-locale fixture (each label lengthened by 30 percent and set `lang="cy"`) for the responsive
  sweep ([stephcraft-lessons](../stephcraft/index.md) item 8), run at 320px; one sentence in
  [responsive](../../responsive/index.md) naming the allowance.
- **Check:** the sweep fails on horizontal overflow or on a clipped label (an element whose text is wider than its box with
  `overflow: hidden`).

### 7. Callout usage limits in the docs

The warning callout page carries limits Lily's `warning-callout` docs lack: at most two per page, at most five lines on
mobile, separate a callout from a button with a paragraph, give the text below its own heading, use the default callout for
time-critical or health-affecting information and the "important" variant for the rest, and **do not use it in transactional
pages** (DHCW and NHS England have not tested it there). Its hidden prefix ("Important:") is skipped when the heading already
says so.

- **Deliverable:** the limits in `warning-callout`'s Advice and When Not to Use. Lily's callout has an optional `label`
  (an `aria-label` on a `<div>`) and no hidden-prefix pattern; document that the consumer puts the hidden "Important"
  text in the content (no new prop, no English from us), and skip it when the heading says so.
- **Check:** a grep in `bin/test` that the Advice section names the limits.

### 8. Double-submit protection is not an attribute

DHCW's `data-prevent-double-click="true"` ignores a second click, works only with JavaScript, and the page itself tells
authors to guard on the server as well. Lily's plan is the pending-state contract for async buttons
([chanhdai-lessons](../chanhdai/index.md) item 9): the button stays focusable and announces that it is pending. A
silent "ignore the second click" attribute fails the user who double-clicks on purpose (a retry) and gives no feedback.

- **Deliverable:** none new; record in `button`'s Advice that duplicate submission is prevented on the server and shown by
  the pending contract, not hidden by an ignore attribute.

## Catalog gaps

Where DHCW has something Lily does not (and where Lily's version should adopt a variant, not a new component).

| DHCW                                | Lily                                | Verdict                                                                                        |
| ----------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| Patient header                      | none (`medical-banner` is a bar)    | Item 3.                                                                                        |
| Warning text (icon and bold line)   | none                                | Also in GOV.UK. Candidate component `warning-text`; low priority.                              |
| Site navigation, overflow           | `navigation-menu`, no overflow      | Item 2.                                                                                        |
| Summary card                        | `card` and `summary-list`           | A composition (item 4).                                                                        |
| Top task, stat, chevron, icon cards | `card`, `care-card`, `feature-card` | Variants of `card`, not components; document the "at most three top tasks" rule if adopted.    |
| Mobile bottom navigation            | `tab-bar`                           | Pattern on `tab-bar` and `navigation-menu`; carries item 5.                                    |
| Dashboard page templates (left nav) | `grail-layout`, `sidebar`           | A composed page demo for staff pages; DHCW also splits public pages (top nav) from staff ones. |
| Phase banner, notification banners  | `phase-banner`, `notification`      | Already present; compare behaviour when a notification-banner topic is next opened.            |
| Session row                         | `collection-list`                   | A pattern, not a component: the whole-item link (P83-T1, 2026-12-14).                          |

## Not adopted

- **The `nhsw-` prefix and `$nhswales-*` Sass tokens.** Lily's classes carry no brand prefix, and its tokens are DTCG JSON.
- **`<strong>` as a tag element.** DHCW's tags are `strong`; that asserts importance to a screen reader on every status.
  Lily's `tag` is a `<span>`.
- **Inline event handlers** (`onsubmit="return false;"`) in examples.
- **One colour, many meanings.** DHCW uses the red tag for both "Urgent" and "Rejected". Lily's status tones are tied to a
  meaning, not a hue ([accessibility](../../accessibility/index.md): no colour-only meaning).
- **Analytics.** The site opts visitors in to Microsoft Clarity. Lily's docs site sets no analytics script (checked `app.html` and the
  root layout), and a design system that sets a cookie it does not have to is a poor example.
- **Figma-first prototyping.** Lily's reference is the working example apps.

## Decisions

Decided 2026-10-28 and implemented the same day.

1. **Overflow navigation (item 2): a mode on `navigation-menu`**, not a new component. `overflow` (default false) publishes
   `data-overflow="true"`; `moreLabel` is required and carries no English. One framework-free module,
   `shared/overflow-navigation.ts`, does the measuring with a `ResizeObserver` on the list.
2. **Patient banner (item 3): a documented composition**, in `medical-banner`'s docs and `AGENTS/components.md`. No component
   is added; it is not named `patient-header` because the suffix table maps `-header` to `<header>`.
3. **AAA exceptions (item 1): follow DHCW for the link roles, darken only the delete button.** Link `#005AA8` is 6.94:1 (AA, not
   AAA) and is recorded in the theme token description; the delete fill is mixed 20 percent towards black (8.2:1).

## Implementation status

| Item | State                                                                                                                                                                                                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Done. Both Wales themes: link, hover, visited, active; delete button; "Upstream tracked" names this site.                                                                                                                                                                                |
| 2    | Done in Svelte, React, Vue, Angular, Web Components, Nunjucks (markup only), HTML (its snippet script inlines the shared module, 2026-10-31), Blazor (JS interop), Alpine. Verified in Chromium with real layout: 8 links fit at 1200px, 3 at 420px, 2 at 320px (re-measured in P18-T2). |
| 3    | Done as a composition.                                                                                                                                                                                                                                                                   |
| 4    | Done in the docs. The `/settings-page` demo is not changed: it is a per-app page with no generator.                                                                                                                                                                                      |
| 5    | Done. 2.4.11 is a required commitment; every theme ends with a pinned "Focus not obscured" section; one spec per app, run on six of seven.                                                                                                                                               |
| 6    | Done. A 30 percent pseudo-locale (`lang="cy"`) at 320px in every app's `responsive.spec.ts`; it found and fixed real overflow (see below). Run on six of seven.                                                                                                                          |
| 7    | Done in the docs.                                                                                                                                                                                                                                                                        |
| 8    | Done in the docs.                                                                                                                                                                                                                                                                        |

What the text-expansion sweep found, all fixed in the apps' own stylesheets or routes: long unbreakable words reached 322 to 346px
at a 320px viewport (`overflow-wrap: anywhere` is now on each app's `body`); two fixed two-column grids in the SvelteKit app
(`/page-layout`, `/task-management`); and the Angular suffix filter select grew past the viewport (`max-width: 100%`).

**Nunjucks Eleventy (2026-10-29):** the build was escaping all macro and page output because `.eleventy.js` built its environment from plain `nunjucks` while Eleventy 3 renders with its `@11ty/nunjucks` fork; `package.json` now aliases `nunjucks` to the fork, and the responsive and focus-obscured specs pass there (174 passed, Chromium).

**Follow-ups closed 2026-10-29** in [tasks.md](../../../tasks.md) Phase 18:

- **P18-T1:** the responsive, focus-obscured and accessibility specs pass in Chromium, Firefox and WebKit in all seven
  apps.
- **P18-T2 and P18-T3:** a `/demos/overflow-navigation` route renders the real component in SvelteKit and in Blazor (the
  Blazor JS interop is shown to run), and passes 6/6 in all three engines.
  - The measured fit is 8 links at 1200px, 3 at 420px and 2 at 320px. The first measurement ("6, 4 and 3") came from a link set that
    was not recorded, so treat it as illustrative.
- **P18-T4:** `warning-text` added to the catalog.
- **P18-T5:** the mobile bottom-navigation pattern is in `AGENTS/components.md`.

**Not verified:** a click outside closing the More list in a real browser; real Safari and Firefox releases (only
Playwright's builds ran).

## Acceptance criteria

- [x] 1. Link, hover, visited and active in both Wales themes match the site; the headers name the source and date.
- [x] 2. The overflow-navigation shape is decided and specified, with the 320px no-script case tested.
- [x] 3. The patient banner is a documented composition (or a component), with the naming rule settled.
- [x] 4. The summary-card composition and its four rules are in the docs.
- [x] 5. 2.4.11 is in the accessibility rules, the themes set `scroll-padding` for fixed bars, and each example app tests it.
- [x] 6. The responsive sweep runs a 30-percent text-expansion fixture with `lang="cy"` at 320px.
- [x] 7. `warning-callout` documents its limits and the hidden-prefix pattern.
- [x] 8. `button`'s Advice states that duplicate submission is a server concern shown by the pending contract.
- [x] The open questions are decided, or recorded as declined.

## Upstream refresh, 2026-12-17

Read 2026-12-17 from the [releases](https://github.com/dhcw-digital-health-and-care-wales/dhcw-design-system/releases), the [v1.8.0 to v1.9.0 comparison](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/compare/v1.8.0...v1.9.0), the [repository README](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system) and the [components page](https://dhcw-design-system.nhs.wales/components/):

- v1.8.0 (11 December) moved the code into a monorepo; v1.9.0 (16 December 2026) adds `--flush` modifiers to breadcrumb and back link (0 above, 24px below), refines the secondary header navigation's hover and focus and the overflow menu background, and tests that a focused secondary navigation link fills with `#ffeb3b` across the whole link.
- The README counts 42 components; the site, now at dhcw-design-system.nhs.wales, still lists 28 and is still beta. Its dark theme is a placeholder, off by default and not agreed with users. Later tags hold source only, so installs should come from npm.
- For Lily: check the two NHS Wales DHCW themes' secondary navigation focus against the whole-link yellow fill, and record the flush spacing as a breadcrumb and back-link recipe, not a component prop. Both are candidate tasks; this refresh changes no theme.

## Related topics

[theme](../../theme/index.md), [accessibility](../../accessibility/index.md),
[internationalization](../../internationalization/index.md), [responsive](../../responsive/index.md),
[stephcraft-lessons](../stephcraft/index.md), [chanhdai-lessons](../chanhdai/index.md),
[components](../../components/index.md), [citations](../../citations/index.md).

## Sources

- [DHCW Design System](https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/) (private beta; read
  2026-10-28): [design principles](https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/design-principles.html),
  [colours](https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/styles/colours.html),
  [typography](https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/styles/typography.html),
  [layout](https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/styles/layout.html),
  [page templates](https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/patterns/page-templates.html),
  [accessibility statement](https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/accessibility-statement.html).
- [WCAG 2.2: Focus Not Obscured (Minimum), 2.4.11](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum).
- [WCAG 2.2: Reflow, 1.4.10](https://www.w3.org/TR/WCAG22/#reflow).

---

Lily™ and Lily Design System™ are trademarks.
