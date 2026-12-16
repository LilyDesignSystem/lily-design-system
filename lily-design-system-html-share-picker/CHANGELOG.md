# Changelog

All notable changes to `@lilydesignsystem/html-share-picker` are
documented here. The format follows [Keep a Changelog](https://keepachangelog.com/),
and this package uses [semantic versioning](https://semver.org/).

## Unreleased

## 0.4.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-html-share-picker/` since 0.3.0; see the monorepo history for this directory.

## 0.3.0 — 2026-10-16

- Added `open` (property and attribute), `disabled` (property and attribute), an `openchange` event and an `onOpenChange` property, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). `openchange` (detail: the new state) fires once for each change, from the user or from `open`, and not for an initial `open` attribute; opening from outside does not move focus; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** The button now has a purely visual `<div class="share-picker-tooltip" role="tooltip" hidden>` sibling holding its `label` text, shown on pointer hover (hoverable, WCAG 1.4.13) or keyboard focus, dismissible with `Escape`, never shown while the disclosure list is open, and deliberately not linked with `aria-describedby`. New `.share-picker-tooltip` class hook; no new attributes or text. Spec clauses 25-30.

**Fixed: tooltip `Escape` now works wherever focus is (WCAG 1.4.13).** The `Escape` handler was on the button only, so a tooltip shown by pointer hover alone could not be dismissed. While visible, the tooltip now listens for `Escape` on the document (no `preventDefault`, no focus move); the listener is added only while visible and removed on hide, re-render and disconnect. Spec clause 31.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-html-share-picker` → `@lilydesignsystem/html-share-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-html-share-picker`'s last published version (`0.2.0`);
its full changelog continues below, now read as history prior to the
rescope. The old unscoped name is deprecated on the registry (never
unpublished), pointing consumers here.

---

## 0.2.0 — 2026-09-16

### Changed (BREAKING)

- **Default icon changed from a Unicode glyph to a bundled SVG.** The
  button's `share-picker-icon` now renders an inline
  `<svg viewBox="0 0 16 16" aria-hidden="true">` (outline right arrow (matching https://testingexamples.github.io/) design,
  `stroke="currentColor"`, `stroke-width="1.6"`, round caps/joins,
  explicit `width="1.05rem" height="1.05rem"`) instead of a text glyph
  in a `<span>`. Renders identically on every platform and font stack —
  no missing-glyph risk, no per-glyph optical-scale correction to maintain (the
  45 root `themes/*.css` files' `--lily-picker-icon-scale` rule is
  dropped for this icon; an SVG's ink fills its own `viewBox` by
  construction). The exported glyph constant **`BLACK_RIGHTWARDS_ARROWHEAD`**
  (➤ U+27A4) is **removed, not renamed** — there is
  no longer a single swappable character value to export. `children`
  still overrides the icon exactly as before.

### Fixed

- **Opening the popup no longer scrolls the page.** The `.focus()`
  calls this component makes on itself — moving focus onto the open
  panel, and back to the trigger button on close — now pass
  `{ preventScroll: true }`. Without it, a popup rendered partly
  off-screen (the shipped default CSS anchors to the left edge and
  grows rightward, which overflows a right-aligned header picker
  unless the consumer adds an `inset-inline-end` override) triggered
  the browser's default scroll-into-view, which read as the whole page
  jumping sideways the instant the picker opened.

## 0.1.1 — 2026-08-26

Fixed: **a pointer click on the button opened and instantly closed the
popup**, making it unusable with a mouse. A trusted click targets the
icon `<span>`; opening runs the state sync, whose `replaceChildren()`
on the button content detaches that span mid-event, so when the same
click bubbled to the document, the outside-click containment check saw
a detached target, judged the click "outside", and closed the popup on
the very click that opened it. Synthetic `button.click()` targets the
button element, which survives the swap — which is why the whole suite
stayed green over it. The handler now judges the click by its
`composedPath()` snapshot, which is immune to mid-event re-renders,
and a regression test clicks the icon span and asserts the popup
stays open (confirmed to fail without the fix).

## 0.1.0 — 2026-07-30

First published release. Nothing earlier shipped, so the
accessibility hardening completed after the initial entry below is
part of 0.1.0 rather than a later version.

### Accessibility hardening (2026-07-29/30)

#### Changed

- **`Tab` from the open list no longer strands keyboard focus.** The
  handler hid the list while it had focus; the browser then moved focus
  to `<body>` and the default Tab restarted from the top of the
  document. Focus now goes to the trigger button first — without
  cancelling the key — so the default Tab proceeds from the picker's
  own position.

#### Added

- The list carries the picker's accessible name (`aria-label` =
  `label`), matching the sibling pickers' listboxes: a screen reader
  entering the list hears what it is for, not just "list, three items".

### Initial entry — 2026-07-21

First release under the name `@lilydesignsystem/html-share-picker`.
The version resets to 0.1.0 because this package name has never been
published; a renamed package carries no release history. Port of the
canonical Svelte helper `@lilydesignsystem/svelte-share-picker` to a
vanilla custom element.

#### Added

- `<share-picker>` custom element: a single-glyph trigger (➤, U+27A4)
  that opens the native share sheet where the browser provides one, and
  otherwise a disclosure list of consumer-supplied destinations plus an
  optional copy-the-URL action.
- Observed attributes `label`, `url`, `share-title`, `text`,
  `copy-label`, `copied-label`, `copy-failed-label`, `strategy`,
  `class`, each with a mirrored camelCase property.
- Property-only `targets`, `onShare`, `onCopy`, `onNativeShare`, each
  callback paired with a bubbling, composed `CustomEvent` (`share`,
  `copy`, `nativeshare`).
- Public methods `openList`, `closeList`, `items`, `currentUrl`, and the
  overridable `renderButtonContent()` hook standing in for the slot the
  other frameworks expose.
- Pure helpers `canShareNatively()`, `canCopy()`, `nextSharePickerId()`,
  and the `BLACK_RIGHTWARDS_ARROWHEAD` glyph constant, exported from
  both the module and the barrel.
- 52 vitest + jsdom cases mapped onto the §7 acceptance clauses, plus
  coverage of the catalog idiom (attribute/property mirroring, the
  `#render` / `#syncState` split holding focus, listener cleanup, SSR
  import safety).

#### Changed

- Renamed from `lily-design-system-html-share-button`. The custom
  element is `<share-picker>` (was `<share-picker>`), the class is
  `SharePicker` (was `SharePicker`), and the class hooks are
  `share-picker*` (were `share-picker*`).
- **The trigger's class is now `share-picker-button`**, matching the
  `{helper}-button` convention the sibling helpers use. Under the old
  name it was `share-picker-trigger`, a documented exception made
  because `.share-button-button` read badly; the rename removes the
  reason for the exception, and the exception is removed with it.
- The `share-title` attribute keeps its name. `title` is a global HTML
  attribute and an `HTMLElement` property, so observing it would paint
  a tooltip over the control and shadow a platform member — the reason
  is unchanged by the rename.
- Event names are unchanged: `share`, `copy`, `nativeshare`.

Previously released in-tree as `lily-design-system-html-share-button`
at 0.1.0; nothing shipped under the current package name.

#### Notes

- No social-network endpoints ship with this package, and there is no
  default copy label — both are deliberate. See `spec/index.md` §2.
- Nothing is persisted and nothing is applied to the document root: this
  helper owns an action, not a user preference.
- Two forced deviations from the cross-framework API: the share title is
  `share-title` / `shareTitle` because `title` is a global HTML
  attribute, and `targets` is property-only because `ShareTarget.href`
  is a function. Both are documented in `spec/index.md` §4.1 and §4.3.

---

Lily™ and Lily Design System™ are trademarks.
