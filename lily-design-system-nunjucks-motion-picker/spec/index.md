# MotionPicker — Specification (Nunjucks helper)

Ported one-to-one from the Svelte canonical
`@lilydesignsystem/svelte-motion-picker` (see AGENTS/helpers.md:
Svelte is the reference; when catalogs disagree, the Svelte side
wins), with one adaptation: the OS `(prefers-reduced-motion: reduce)`
check is unavailable at template-render time (no `matchMedia` on the
server), so the macro marks `motions[0]` selected server-side and
`motion-picker.client.js` applies the real OS check on init — the
same "server marks something honestly, client refines it" pattern
this catalog's `theme-picker` already uses for its (opt-in)
`prefers-color-scheme` detection.

## 1. Purpose

A headless control that lets a user pick a motion (animation) preference
and have the app remember it. The component owns DOM application +
persistence; the consumer owns the actual `prefers-reduced-motion`
CSS/JS behaviour keyed on `[data-motion="{slug}"]`.

## 2. Scope

In scope: rendering an icon button that opens a WAI-ARIA APG listbox,
resolving the initial value (deferring to the platform's own
`(prefers-reduced-motion: reduce)` media query before falling back to
an arbitrary default), writing `data-motion` to a target, persistence,
change events.
Out of scope: which animations actually get suppressed, transition
choreography, or any visual styling — those are the consumer's CSS/JS,
gated on the `data-motion` attribute this component sets.

## 3. HTML

`<div class="motion-picker {class}">` containing a hidden input
(carries `name`), a `<button class="motion-picker-button"
aria-label="{label}" aria-haspopup="listbox" aria-expanded
aria-controls>` whose only content is the `aria-hidden` bundled
two-bar pause SVG icon (`viewBox="0 0 16 16"`, replaceable via a
`{% call %}` block), and a `<ul class="motion-picker-list"
role="listbox" aria-label="{label}" tabindex="-1" hidden>` of
`<li class="motion-picker-option" role="option" aria-selected>`
entries, one per slug, with `data-active` mirroring the
`aria-activedescendant` cursor. Right after the button sits `<div class="motion-picker-tooltip" role="tooltip" id="{id}-tooltip" hidden>{label}</div>`.

**Tooltip.** `.motion-picker-tooltip` is a sibling right after the icon button, always in the markup, `hidden` at rest, holding the button's `label` text (no new macro argument, no new English). `client.js` shows it while the pointer is over the button or over the tooltip itself (hoverable) and while the button has keyboard focus (`:focus-visible`; a mouse click's focus does not count); `Escape` dismisses it without moving focus, wherever focus is while the tooltip is visible (a document-level `keydown` listener exists only while it is shown, so pointer-hover-only works too; WCAG 1.4.13), until the pointer re-enters or focus leaves and returns; it is never shown while the listbox is open. It is purely visual: the text duplicates the button's `aria-label`, so it is deliberately **not** linked with `aria-describedby` (that would announce the name twice). Position and appearance are consumer/theme CSS, via the `hidden` attribute. Canonical reference: the Svelte helper's Tooltip paragraph.

## 4. Props

| Prop           | Type                       | Required | Default    |
| -------------- | -------------------------- | -------- | ---------- |
| `label`        | `string`                   | yes      | —          |
| `motions`      | `string[]`                 | yes      | —          |
| `value`        | `string`                   | no       | `""`       |
| `defaultValue` | `string`                   | no       | —          |
| `storageKey`   | `string`                   | no       | —          |
| `name`         | `string`                   | no       | `"motion"` |
| `target`       | `HTMLElement \| null`      | no       | `<html>`   |
| `motionLabels` | `Record<string,string>`    | no       | `{}`       |
| `onChange`     | `(motion: string) => void` | no       | —          |
| `class`        | `string`                   | no       | `""`       |

## 5. Behaviour

On apply: set `data-motion="{slug}"` on `target`; if `storageKey`,
write to `localStorage`; call `onChange(slug)`. Applying is
**idempotent** — a slug already applied is a no-op, so nothing repeats
and `onChange` does not re-fire; the apply effect can run for reasons
other than a motion change, and a consumer whose `onChange` writes
reactive state would otherwise re-enter it until the framework abandons
updating the component, freezing the listbox mid-open with a stale
`aria-expanded` (the concrete Svelte failure mode is
`effect_update_depth_exceeded`; see AGENTS/helpers.md).

Initial value resolves `value` > storage > `defaultValue` > the
platform's `(prefers-reduced-motion: reduce)` preference (`"reduce"`
if offered, else `"no-preference"` if offered) > `motions[0]`. This is
the one place MotionPicker's default differs from its `text-size-picker`
and `theme-picker` siblings: those default to an arbitrary fixed slug
("medium"), because font size and colour scheme have no OS-reported
user preference to defer to. Motion does — `(prefers-reduced-motion:
reduce)` is a real accessibility signal (WCAG 2.3.3, Animation from
Interactions), and a consumer who ships `["no-preference", "reduce"]`
gets an app that already respects the OS setting before anyone touches
the control. SSR-safe: `prefersReducedMotion()` returns `false` when
`window`/`matchMedia` are absent (the server), and the client re-derives
the real value inside `$effect` on mount — never during SSR render, so
no server/client markup mismatch.

`labelFor(slug)` returns `motionLabels[slug]` if present, else the slug
title-cased per hyphen-word (`no-preference` → "No Preference").

Opening an empty list activates no option, so `aria-activedescendant`
is absent rather than pointing at an id that does not exist.

## 6. Accessibility

WCAG 2.2 AAA target; directly supports 2.3.3 (Animation from
Interactions, AAA) by giving the user an explicit, persistent override
of the platform's reduced-motion preference. WAI-ARIA APG listbox
pattern: focus moves to the list, the cursor is `aria-activedescendant`,
arrows clamp, `Home` / `End` jump, `PageUp` / `PageDown` move by ten
(clamped), printable characters typeahead over the labels (a single
character advances to the next match and repeats cycle; a
multi-character buffer refines from the active option), `Enter` /
`Space` select and return focus to the button, `Escape` closes without
changing the value. `Tab` closes — after moving focus to the button,
without cancelling the key, so the browser's default Tab proceeds from
the picker's position instead of restarting from `<body>` when the
focused list is hidden.

## 7. Acceptance criteria

- §7.1 Renders an icon button (`aria-haspopup="listbox"`,
  `aria-expanded`, `aria-controls`) and a `role="listbox"` list.
- §7.2 `aria-label` names both the button and the listbox.
- §7.3 One `role="option"` per motion slug; the hidden input carries `name`.
- §7.4 The selected option is `aria-selected`; the cursor is
  `aria-activedescendant`, mirrored to `data-active`.
- §7.5 Default labels title-case the slug; `motionLabels` overrides.
- §7.6 Initial value defers to `(prefers-reduced-motion: reduce)` when
  `defaultValue` and storage are both absent — `"reduce"` if that
  matches and is offered, `"no-preference"` if it doesn't match and is
  offered, else `motions[0]`.
- §7.7 Applies `data-motion` to `document.documentElement`.
- §7.8 Selecting an option with the pointer updates `data-motion`,
  fires `onChange`, and closes the listbox (`aria-expanded="false"`,
  list `hidden`) — the same close `Enter` performs.
- §7.9 Persists to `localStorage` and re-reads on a fresh mount.
- Stores nothing on a first visit, until a choice: the starting value is not written (tasks.md P48-T14b).
- §7.10 An explicit `value` wins over storage, OS preference, and defaults.
- §7.12 Extra attributes spread onto the root.
- §7.13 Custom `children` rendering receives the motion context.
- §7.14 `Tab` from the open list puts focus on the button before
  closing, so the default Tab proceeds from the picker's position.
- §7.15 A repeated typeahead character cycles through its matches;
  a multi-character buffer refines from the active option.
- §7.16 `PageUp` / `PageDown` move the cursor by ten, clamped.
- §7.17 An empty list opens without `aria-activedescendant`.
- §7.18 `onChange` fires once per changed value, not once per effect
  run: a prop change that re-runs the apply effect does not re-fire it.
- §7.19 Renders `.motion-picker-tooltip` (`role="tooltip"`) as a sibling right after the icon button, holding the button's label, `hidden` at rest, and the button carries no `aria-describedby`.
- §7.20 Pointer over the button shows it; leaving hides it.
- §7.21 It stays visible while the pointer is over the tooltip itself.
- §7.22 Keyboard focus on the button (`:focus-visible`) shows it; blur hides it; mouse-induced focus does not.
- §7.23 `Escape` on the button dismisses it without moving focus; re-entering shows it again.
- §7.24 It is never shown while the listbox is open.
- §7.25 Initialising the same root twice replaces the first tooltip wiring rather than doubling it.
- §7.26 Pointer hover shows the tooltip with focus elsewhere; Escape pressed on `document.body` or another element dismisses it (without `preventDefault`, without moving focus), and the document `keydown` listener exists only while the tooltip is visible (removed on hide, `destroy()` and re-init).

## 8. Relationship to the other four preference/action helpers

MotionPicker follows the exact icon-button + APG-listbox contract in
AGENTS/helpers.md shared by `theme-picker`, `locale-picker`, and
`text-size-picker` — same markup shape, same keyboard contract, same
idempotent-apply rule, same bundled-SVG-icon convention (reversed
2026-09-16 from a Unicode glyph). It is additive:
existing catalogs, counts, and contracts for the other four helpers are
unchanged by its introduction.

## 9. Tracking

- **2026-09-16**: default icon changed from the Unicode glyph U+23F8
  PAUSE SIGN + U+FE0E (exported as `PAUSE_SIGN`) to a bundled outline
  SVG. Maintainer-directed, applied to all five page-header pickers
  the same day. The glyph constant was removed, not renamed.

## Open state and disabled (2026-10-16)

Macro params `open?: boolean` and `disabled?: boolean`; client option `onOpenChange(open)`, a bubbling `openchange` event (`detail`: the new state) and the controller methods `isOpen()`, `setOpen(next)` and `setDisabled(next)`. Idiom: the macro renders the state (a popup rendered open has `aria-expanded="true"` and no `hidden`; `disabled` wins and renders a closed popup), the client reads it as the initial state and never reports it, and the callbacks and methods carry changes after that. `setOpen` is state only (focus does not move); the keys and the pointer still move it. Tests: "open state and disabled".
