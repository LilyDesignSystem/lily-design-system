# Accessibility recipes

Short recipes for common accessibility tasks in a service built with the Lily Design System™. Each says when to use it,
shows the markup, and says how to check it, with the WCAG 2.2 success criterion it serves. The components render the
ARIA themselves; these recipes are about the parts your page supplies. The docs site serves this page at
[lilydesignsystem.com/accessibility-recipes/](https://lilydesignsystem.com/accessibility-recipes/). For whole working
forms, see [recipes/](../../recipes/index.md).

## Name an icon-only button

When a button shows only an icon. The `icon-button` component requires a `label`, which becomes the button's
accessible name; the icon itself is hidden from assistive technology.

```html
<button
  class="icon-button"
  type="button"
  aria-label="Close message"
>
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
  >
    …
  </svg>
</button>
```

Check: a screen reader says "Close message, button". WCAG 4.1.2 Name, Role, Value.

## Link an error to its field

When a field's answer is wrong. Say what is wrong in words, mark the field invalid, and link the two.

```html
<label for="dob">Date of birth</label>
<p
  id="dob-error"
  class="error-message"
>
  Enter a date of birth in the past
</p>
<input
  id="dob"
  class="text-input"
  aria-invalid="true"
  aria-describedby="dob-error"
/>
```

On submit, list every error in an `error-summary` at the top of the form and move focus to it. Check: the screen reader
reads the error with the field's name, and the field is not shown as invalid before anyone has used it (the themes use
`:user-invalid`). WCAG 3.3.1 Error Identification, 3.3.3 Error Suggestion. Recipe:
[recipes/field/with-error.html](../../recipes/field/with-error.html).

## Announce a change once

When something updates without the person asking, such as "Saved" or "3 results". Put the message in a region that
exists before the change, and change only its text.

```html
<p
  role="status"
  class="save-status"
></p>
<!-- later, from your script: -->
<!-- document.querySelector(".save-status").textContent = "Draft saved at 10:32"; -->
```

Use `role="alert"` only for what must interrupt. Do not make a timer or a counter live: announce the value it lands on.
Check: the message is read once, without moving focus. WCAG 4.1.3 Status Messages.

## Open a modal dialog

When a task needs the person's full attention. Use `dialog` (or `alert-dialog` for a decision), opened through its
`open` prop: it calls `showModal()`, so the page behind is inert, Tab stays inside, Escape closes it and focus returns
to the button that opened it. Give it a heading and a close button.

Check: with the keyboard alone, open it, Tab round it without leaving, press Escape, and land back on the opener. WCAG
2.1.2 No Keyboard Trap, 2.4.3 Focus Order.

## Skip to the main content

On every page. The skip link is the first focusable element and leads to `<main>`.

```html
<body>
  <a
    class="skip-link"
    href="#main"
    >Skip to main content</a
  >
  <header>…</header>
  <main
    id="main"
    tabindex="-1"
  >
    …
  </main>
</body>
```

Check: press Tab once after the page loads; the link appears, and Enter moves to the main content. WCAG 2.4.1 Bypass
Blocks.

## Keep focus clear of a fixed bar

When a header or a bottom navigation is fixed to the viewport. Tell the theme the bar's height, and the browser scrolls
a focused control clear of it.

```css
:root {
  --lily-fixed-bar-block-start: 4rem; /* the fixed header's height */
}
```

Check: Tab through a long form; no focused field is hidden under the bar. WCAG 2.4.11 Focus Not Obscured (Minimum).

## Hide a toolbar on scroll, never from the keyboard

When a fixed toolbar goes as the page scrolls down. A script marks which way the page moves; the stylesheet hides the bar only
when nobody is in it and motion is welcome. Move it, never `display: none`, so Tab and a screen reader still reach it.

```css
@media (prefers-reduced-motion: no-preference) {
  :root:not([data-motion="reduce"]) .hiding-tool-bar[data-away]:not(:focus-within, :hover) {
    translate: 0 100%;
  }
}
```

Check: scroll down until the bar goes, then press Tab until focus reaches it; it is back on screen at once. Do not hide a bar that
holds the only copy of an action. WCAG 2.1.1 Keyboard, 2.4.11 Focus Not Obscured (Minimum). Recipe:
[recipes/tool-bar/hides-on-scroll.html](../../recipes/tool-bar/hides-on-scroll.html).

## Make choice chips that stay in the form

When options look like chips. Keep a real radio or checkbox in each label and hide it by clipping, never with
`display: none`.

```css
.choice-chip input {
  position: absolute;
  clip-path: inset(50%);
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
}
.choice-chip:has(input:checked) {
  /* selected look */
}
.choice-chip:has(input:focus-visible) {
  outline: 2px solid var(--lily-focus-ring);
  outline-offset: 2px;
}
```

Check: Tab reaches the group, the arrow keys move between options, and the choice is submitted with the form. WCAG 2.1.1
Keyboard, 4.1.2 Name, Role, Value. Recipe: [recipes/radio-group/one-choice.html](../../recipes/radio-group/one-choice.html).

## Let a wide table scroll by itself

When a table is wider than a phone. Put it in a `horizontal-scroller`, a labelled region that can take focus and
scroll, so the page does not.

```html
<div
  class="horizontal-scroller"
  role="region"
  aria-label="Test results"
  tabindex="0"
>
  <table class="table">
    …
  </table>
</div>
```

Check: at 320 CSS pixels wide only the table scrolls, and a keyboard user can scroll it with the arrow keys after
tabbing to it. WCAG 1.4.10 Reflow.

## Show status with more than colour

When something is good, bad or in between. Write the status in words, and let colour add to it. `status-light` renders
its coloured dot hidden from assistive technology, beside the label you pass.

```html
<span
  class="status-light"
  role="status"
  data-variant="negative"
>
  <span
    class="status-light-dot"
    aria-hidden="true"
  ></span>
  <span class="status-light-label">Overdue</span>
</span>
```

Check: in greyscale, or with a colour-blindness simulator, every status can still be told apart. WCAG 1.4.1 Use of Colour.

## Stop motion for people who ask

When you add a transition or an animation. Lily animates nothing; your CSS turns motion off on request.

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms;
    transition-duration: 0.01ms;
  }
}
```

Check: turn on reduced motion in the operating system; nothing slides, spins or fades. WCAG 2.3.3 Animation from
Interactions. More: [motion recipes](../patterns/motion/index.md).

## Support right-to-left languages

When a page may be in Arabic, Hebrew, Persian or Urdu. Set the language and direction on the page, and write CSS with
logical properties.

```html
<html
  lang="ar"
  dir="rtl"
></html>
```

Check: the layout mirrors, arrows point the right way, and nothing overlaps. WCAG 1.3.2 Meaningful Sequence, 3.1.1
Language of Page.
