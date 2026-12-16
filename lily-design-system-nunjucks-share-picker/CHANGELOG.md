# Changelog — SharePicker (Nunjucks)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.4.0 — 2026-12-16

- Released to npm `latest` with the changes made in `lily-design-system-nunjucks-share-picker/` since 0.3.0; see the monorepo history for this directory.

## 0.3.0 — 2026-10-16

- Added macro params `open` and `disabled`, client option `onOpenChange`, a bubbling `openchange` event and the client methods `isOpen()`, `setOpen(next)` and `setDisabled(next)`, ported from the Svelte package's `open`, `onOpenChange` and `disabled` (spec "Open state and disabled"). A popup rendered open starts open (and is not reported); `setOpen` changes it from outside without moving focus; `disabled` disables the button and closes an open popup.

## 0.2.0 — 2026-10-04

**Added: picker tooltip (minor, additive).** The macro now renders `<div class="share-picker-tooltip" role="tooltip" id="{id}-tooltip" hidden>{label}</div>` as a sibling right after the icon button — the button's existing `label`, no new macro argument, no new English text, deliberately not linked with `aria-describedby`. The client wires it: shown on pointer hover (over the button or the tooltip itself) or keyboard focus (`:focus-visible`); `Escape` on the button dismisses it without moving focus; never shown while the popup is open; idempotent across repeated init. New class hook `.share-picker-tooltip`; theme CSS for it already ships in `themes/`. Ports the canonical Svelte change.

**Fixed: tooltip Escape now works wherever focus is.** While the tooltip is visible, `client.js` listens for `Escape` on the document (added only while visible, removed on hide, `destroy()` and re-init), so a tooltip shown by pointer hover alone with focus elsewhere can be dismissed (WCAG 1.4.13). It never calls `preventDefault`/`stopPropagation` and never moves focus.

## 0.1.0 — 2026-09-16

**Package renamed: `lily-design-system-nunjucks-share-picker` → `@lilydesignsystem/nunjucks-share-picker`.** npm scoped packages
are registry-distinct from their unscoped counterparts, so this is a
new package with no publish history of its own — version reset to
`0.1.0` per this project's established rename precedent (the July
2026 `*-select` → `*-picker` rename). No code or behaviour change
relative to `lily-design-system-nunjucks-share-picker`'s last published version (`0.2.0`);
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

Metadata-only patch; no behaviour change. Ships the corrected package
metadata to the registry: the project SPDX license menu (`MIT OR
Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause`) replacing
the single-license field that contradicted the repository's
LICENSE.md, `repository`/`homepage`/`bugs` URLs, a named author, and a
description that says what the package does.

## 0.1.0 — 2026-07-30

First published release. Nothing earlier shipped, so the
accessibility hardening completed after the initial entry below is
part of 0.1.0 rather than a later version.

### Accessibility hardening (2026-07-29/30)

Accessibility hardening, ported from the canonical Svelte helper.

#### Changed

- **`Tab` from the open list no longer strands keyboard focus.** The
  handler hid the list while one of its items had focus; the browser
  then moved focus to `<body>` and the default Tab restarted from the
  top of the document. Focus now goes to the trigger button first —
  without cancelling the key — so the default Tab proceeds from the
  picker's own position.

#### Added

- The list carries the picker's accessible name (`aria-label` =
  `label`), matching the sibling pickers' listboxes: a screen reader
  entering the list hears what it is for, not just "list, three
  items".

### Initial entry — 2026-07-21

First release under the name `@lilydesignsystem/nunjucks-share-picker`.
The package was renamed from `lily-design-system-nunjucks-share-button`
before it was ever published, so this is the initial release of the
helper as well as its first under the new name. It is a port of the
canonical `@lilydesignsystem/svelte-share-picker` helper, following
the catalog's macro + `client.js` split.

The rename also retires the trigger-class exception: the button is now
`.share-picker-button`, matching `theme-picker`, `locale-picker` and
`text-size-picker`. It was `share-picker-trigger` only because
`.share-button-button` read badly, and the new name removes the reason.

#### The package as it stands

- **`share-picker.njk`** — the `sharePicker(opts)` macro. Renders a
  `<div class="share-picker">` root containing a glyph-only
  `<button class="share-picker-button">` (U+27A4), a
  `<ul class="share-picker-list" hidden>` of destination `<a>` elements
  plus an optional copy `<button>`, and a polite
  `<p class="share-picker-status">` live region. Ids are deterministic,
  derived from `opts.name` (default `"share"`) or an explicit `opts.id`.
- **`share-picker.client.js`** — the runtime. Owns open/close, focus
  movement, the keyboard contract, outside-click and focus-out
  dismissal, the `navigator.share` path, and clipboard copy. Exports
  `initSharePicker`, `autoInit`, `canShareNatively`, `canCopy`,
  `nextSharePickerId`, `shareTargetHref`, and
  `BLACK_RIGHTWARDS_ARROWHEAD`.
- **Owns an action, not a preference** — applies nothing to the document
  root and persists nothing.
- **`share-picker.test.ts`** — 55 vitest cases mapped 1:1 onto the §7
  clauses of `spec/index.md`.

---

## Prior history — released in-tree as `lily-design-system-nunjucks-share-button`

The entries below record this package's development under its
former name. Nothing was ever published under the
`@lilydesignsystem/nunjucks-share-picker` name before 0.1.0 above,
so these version numbers do not describe releases of the current
package. They are kept because the DOM contract, keyboard
behaviour and breaking changes they describe are still the ones
in force.

### 0.1.0 — 2026-07-21 (drafted, never published)

Initial release. Port of the canonical
`@lilydesignsystem/svelte-share-picker` helper to the Nunjucks catalog,
following the catalog's macro + `client.js` split.

#### Added

- **`share-picker.njk`** — the `sharePicker(opts)` macro. Renders a
  `<div class="share-picker">` root containing a glyph-only
  `<button class="share-picker-button">`, a `<ul class="share-picker-list" hidden>`
  of destination `<a>` elements plus an optional copy `<button>`, and a
  polite `<p class="share-picker-status">` live region. Ids are
  deterministic, derived from `opts.name` (default `"share"`) or an
  explicit `opts.id`.
- **`share-picker.client.js`** — the runtime. Owns open/close, real
  focus movement, the keyboard contract, outside-click and focus-out
  dismissal, the `navigator.share` path, and clipboard copy. Exports
  `initSharePicker`, `autoInit`, `canShareNatively`, `canCopy`,
  `nextSharePickerId`, `shareTargetHref`, and
  `BLACK_RIGHTWARDS_ARROWHEAD`.
- **`share-picker.test.ts`** — 55 vitest cases mapped 1:1 onto the §7
  clauses of `spec/index.md`.
- Docs: `spec/index.md`, `index.md`, `AGENTS.md`, `CLAUDE.md`,
  `docs/accessibility.md`, `docs/ssr.md`, `examples/`.

#### Deviation from the canonical Svelte helper — `href` is a string

**This is the one place this port could not follow the canonical API,
and it is deliberate.**

The Svelte helper types a share target's `href` as a function:

```ts
href: (url: string, title: string, text: string) => string;
```

so the consumer builds the whole URL and no endpoint convention is baked
in. **A Nunjucks macro cannot call an arbitrary JavaScript function.**
Templates may call filters and globals registered on the environment and
nothing else; a function passed through `opts` renders as the empty
string. Honouring the canonical signature in the template would have
required every consumer to register a custom filter before the helper
worked at all — which makes it un-droppable-in and puts an escaping
hazard in the consumer's hands.

**So the macro takes each target's `href` as an already-resolved
string:**

```js
{ id: "mastodon", label: "Mastodon", href: "https://…", newTab: true }
```

Three things make this the right trade:

1. The consumer is rendering server-side and **already holds** `url`,
   `title` and `text`. Calling their own URL-builder one line earlier
   costs them nothing.
2. The rendered anchors carry real, final hrefs — which is precisely
   what gives this helper its partial no-JS story (below). A
   function-based macro API could not have produced them.
3. The _contract_ is unchanged: the consumer still owns the whole URL,
   and still no third-party endpoint ships.

**The function form survives on the client**, where functions are
callable. `initSharePicker(root, {targets})` accepts targets whose
`href` is a function, matches them to the rendered anchors by
`data-target-id`, and rewrites each `href` from the live URL at init and
on every open. `shareTargetHref(target, url, title, text)` is exported
as the pure resolver and accepts **both** forms, so a single `targets`
array can feed the template and the module. A registered Nunjucks filter
is also a function a template may call, so consumers who want the
function ergonomics server-side can have them that way.

Rationale in full: `spec/index.md` §3.3.

#### Degradation without JavaScript — partial, and better than the siblings

Unlike `theme-picker`, `locale-picker` and `text-size-picker`, which are
**totally inert** without their client module, this helper degrades
partially:

- **The destination links work.** Real `<a href>` elements with final
  URLs: they navigate, middle-click, open-in-new-tab, and expose "copy
  link address".
- **The list cannot be opened.** It is rendered `hidden` and only the
  client removes that, so the links are unreachable _through the
  control_.
- **Copy does not function.** It is a `<button>` with no handler.
- **The native share sheet is never reached.**

The difference is architectural, not incidental: the `*-select` helpers
apply a _preference_ to the document, which is inherently a runtime act,
while this helper's primary affordance is _navigation_, which HTML does
on its own. Stated precisely in `docs/ssr.md`, including how to render a
permanently-open list if full no-JS operation is a hard requirement.

#### Notes carried over from the canonical helper

- **No social-network endpoints ship.** No URL templates for X /
  Facebook / LinkedIn / Reddit or anything else. Which networks exist is
  an editorial and privacy decision belonging to the consumer, and share
  URLs change.
- **No default `copyLabel`.** The copy item renders only when the label
  is supplied, because a default would be a hardcoded English string —
  `AGENTS/internationalization.md` forbids it. `copiedLabel` and
  `copyFailedLabel` are likewise undefaulted.
- **A disclosure, not a menu.** Destinations carry **no `role`
  override**; `role="menuitem"` would strip middle-click,
  open-in-new-tab and copy-link-address.
- **The trigger class is `share-picker-button`**, following the
  catalog's `{helper}-button` convention with no exception.
- **A dismissed native sheet ends the interaction** and does not fall
  through to the list, which would resurrect UI the user just dismissed.
- **Nothing is persisted and nothing is applied to the document.** This
  is the first helper in the catalog that owns an _action_ rather than a
  user preference: no `localStorage`, no `data-*` on the document root.

---

Lily™ and Lily Design System™ are trademarks.
