# Motion recipes

How to animate Lily components in your own CSS without costing anyone access. Lily's headless components never move on their
own ([AGENTS/accessibility.md](../../../AGENTS/accessibility.md)); motion is a choice your stylesheet makes, so these recipes are
CSS and a few lines of script, not components. Each one names the WCAG criteria it keeps, and each has a
`prefers-reduced-motion` fallback. The SvelteKit examples app shows them at `/motion-recipes`, checked by
`e2e/motion-recipes.spec.ts` with reduced motion emulated, except the leaving dialog, which the Svelte package tests. Source: [spec/lessons/magicui](../../../spec/lessons/magicui/index.md).

## Rules every recipe follows

- **Motion is opt in, never opt out.** Write animations inside `@media (prefers-reduced-motion: no-preference)`, so a browser or
  user that asks for less motion gets none by default, and an old browser gets the still version.
- **Reduced motion is not no information.** The still version says everything the moving one does.
- **Anything that moves for more than five seconds can be paused** with a real control, not only by hovering (WCAG 2.2.2).
- **Hover and focus parity.** An effect shown on hover is shown on keyboard focus too (`:hover, :focus-visible`, or
  `:focus-within` for a group), or it is decoration only and carries no information or action (WCAG 2.1.1, 1.4.13).
- **Never hide content to reveal it.** Content waiting to animate in is still in the page, in the accessibility tree, readable and at
  full contrast; motion changes how it arrives, not whether it is there (WCAG 1.3.1, 1.4.3, 2.4.7).
- **Copies are hidden once.** A repeated copy made for a visual loop is `aria-hidden="true"` and `inert`, so it is neither read
  twice nor reachable by Tab.
- **Animated text keeps its real text.** The value at rest is real text in the DOM; a live region announces only the value it lands
  on (the animated-text rule in [AGENTS/accessibility.md](../../../AGENTS/accessibility.md)).

## Marquee

A strip of items that scrolls on its own: logos, partners, headlines. Lily has no `marquee` component (spec/lessons/magicui item 1
is a maintainer decision); this is the CSS-only version.

```html
<section
  class="marquee"
  aria-label="Our partners"
>
  <button
    type="button"
    class="marquee-pause"
    aria-pressed="false"
  >
    Pause the partner list
  </button>
  <div class="marquee-track">
    <ul class="marquee-list">
      <li>North Clinic</li>
      <li>South Clinic</li>
      <li>East Clinic</li>
    </ul>
    <ul
      class="marquee-list"
      aria-hidden="true"
      inert
    >
      <li>North Clinic</li>
      <li>South Clinic</li>
      <li>East Clinic</li>
    </ul>
  </div>
</section>
```

```css
/* Still (reduced motion, or paused): the items wrap and the copy is not drawn, so nothing is clipped. */
.marquee-list {
  display: flex;
  flex-wrap: wrap;
}
.marquee-list[aria-hidden="true"] {
  display: none;
}
@media (prefers-reduced-motion: no-preference) {
  .marquee:not([data-paused]) {
    overflow: hidden;
  }
  .marquee:not([data-paused]) .marquee-track {
    display: flex;
    inline-size: max-content;
    animation: marquee 30s linear infinite;
  }
  .marquee:not([data-paused]) .marquee-list {
    flex-wrap: nowrap;
  }
  .marquee:not([data-paused]) .marquee-list[aria-hidden="true"] {
    display: flex;
  }
  .marquee:hover .marquee-track,
  .marquee:focus-within .marquee-track {
    animation-play-state: paused;
  }
}
@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}
/* Right to left: scroll the other way. */
:dir(rtl) .marquee-track {
  animation-direction: reverse;
}
```

```js
const marquee = document.querySelector(".marquee");
const pause = marquee.querySelector(".marquee-pause");
pause.addEventListener("click", () => {
  const paused = pause.getAttribute("aria-pressed") !== "true";
  pause.setAttribute("aria-pressed", String(paused));
  marquee.toggleAttribute("data-paused", paused);
});
```

- The first list is the content; the copy exists only to close the loop, so it is `aria-hidden` and `inert`.
- The pause button is a real toggle (`aria-pressed`) with the consumer's words, and it stops the motion for good, not only while
  the pointer rests on it (WCAG 2.2.2). Hover and focus both pause it (parity).
- Under reduced motion, or once paused, the strip is still and its items wrap, so none is clipped at 320px (WCAG 1.4.10). Keeps:
  1.4.10, 2.1.1, 2.2.2, 2.3.3.

## A number that changes

A `statistic` whose value changes (a count of waiting patients, a total). The value is real text; the motion is a short slide of
the new value, and the announcement is the final value, once.

```html
<div class="statistic">
  <span class="statistic-label">Waiting</span>
  <span
    class="statistic-value"
    aria-live="polite"
    data-changed
    >13</span
  >
</div>
```

```css
@media (prefers-reduced-motion: no-preference) {
  .statistic-value[data-changed] {
    animation: statistic-arrive 300ms ease-out;
  }
}
@keyframes statistic-arrive {
  from {
    transform: translateY(0.4em);
    opacity: 0.4;
  }
}
```

```js
function setValue(element, text) {
  element.removeAttribute("data-changed");
  void element.offsetWidth; // restart the animation
  element.textContent = text; // the real value, at once
  element.setAttribute("data-changed", "");
}
```

- The text changes immediately; only its arrival moves, so a screen reader and a copy-paste always get the true value.
- Do not count up through every number in between: each one would be announced, or would be wrong for a moment. If you want rolling
  digits, draw them in an `aria-hidden` copy that is removed when it settles.
- Under reduced motion the number simply changes. Keeps: 2.3.3, 4.1.3.

## Ease in on scroll, without hiding or fading anything

Content that rises into place as it scrolls into view (the "fade-in" of most libraries, without the fade). It is never removed,
made invisible or faded first, so a reader, a search engine and a keyboard user who tabs to it see it at once, at full contrast.

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .ease-in {
      animation: ease-in linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 25%;
    }
  }
}
.ease-in:focus-within {
  animation: none;
}
@keyframes ease-in {
  from {
    transform: translateY(1.5rem);
  }
}
```

- **Move, do not fade.** Text below full opacity fails contrast for as long as it is faint: body text faded to 0.35 measures about
  2:1, and a link stays under 4.5:1 even at 0.75 (WCAG 1.4.3). If you must fade, fade a decorative layer, never the text.
- Never start from `visibility: hidden` or `display: none`, and apply the start state by the animation alone, so without support,
  without CSS or under reduced motion the content is simply there.
- A focused element inside is shown at once (`:focus-within`), so keyboard focus is never on something still moving (WCAG 2.4.7).
- No script, no IntersectionObserver class that a failed script would leave hidden. Keeps: 1.3.1, 1.4.3, 2.3.3, 2.4.7.

## Open and close with CSS alone

A fade or slide on a `<dialog>` or a `[popover]`, with no script: `@starting-style` gives the opening its first frame, and
`transition-behavior: allow-discrete` on `display` and `overlay` holds the element in view while it leaves. The themes
already fade a dialog in; this adds the movement, the closing side and popovers.

```css
@media (prefers-reduced-motion: no-preference) {
  .dialog,
  .dialog::backdrop,
  .popover {
    opacity: 0;
    transition:
      opacity 200ms ease,
      translate 200ms ease,
      overlay 200ms allow-discrete,
      display 200ms allow-discrete;
  }
  .dialog:not([open]),
  .popover:not(:popover-open) {
    translate: 0 1rem;
  }
  .dialog[open],
  .dialog[open]::backdrop,
  .popover:popover-open {
    opacity: 1;
  }
  @starting-style {
    .dialog[open],
    .dialog[open]::backdrop,
    .popover:popover-open {
      opacity: 0;
    }
    .dialog[open],
    .popover:popover-open {
      translate: 0 1rem;
    }
  }
}
```

What it does and does not do, measured in Playwright's browsers on 2026-12-30:

- **Opening** moves in Chromium, Firefox and WebKit.
- **Closing** moves in Chromium only. Firefox and WebKit have no `overlay`, and close at once: nothing is lost, so this is a
  fair enhancement.
- **The page is not inert while it leaves.** `close()` ends modality and returns focus at once, so a click lands on the page
  behind a dialog that is still fading (seen in Chromium). Keep it short. Where a second press must not reach the page, after
  a delete or a payment, use the next recipe, which keeps the dialog open until its motion has ended.
- With reduced motion there is no transition, and both happen at once. Keeps: 2.3.3, 2.4.3.
- Shown at `/motion-recipes` in the SvelteKit examples app, with `e2e/motion-recipes.spec.ts`.

## A dialog that leaves with motion

The themes fade a dialog in and close it at once, so a closed dialog never lingers over the page. If you want it to move as it
leaves, keep it **open** until the motion has ended. Then it is still modal: the page behind stays inert, and the second half of a
double click cannot land on a button behind it. Send every way of closing through one function:

```svelte
<script lang="ts">
  let open = $state(false);
  let leaving = $state(false);
  let content: HTMLElement | undefined = $state();

  async function leave() {
    if (leaving) return;
    leaving = true;
    await new Promise(requestAnimationFrame); // now the class, and so the animation, is there
    const dialog = content?.closest("dialog");
    await Promise.allSettled((dialog?.getAnimations() ?? []).map((a) => a.finished));
    leaving = false;
    open = false;
  }

  function remove() {
    if (leaving) return; // a second press while it leaves
    deleteThePerson();
    leave();
  }
</script>

<Dialog
  label="Delete this person?"
  class={leaving ? "leaving" : ""}
  returnFocus={() => (deleted ? heading : undefined)}
  bind:open={() => open, (value) => (value ? (open = true) : leave())}
>
  <div bind:this={content}>…</div>
</Dialog>
```

```css
@media (prefers-reduced-motion: no-preference) {
  dialog.leaving {
    animation: leave 200ms ease-in forwards;
  }
}
@keyframes leave {
  to {
    opacity: 0;
    translate: 0 1rem;
  }
}
```

- The function binding is what catches Escape and the backdrop: the dialog asks to close, and `leave` answers.
- `getAnimations()` without `subtree` waits for the dialog's own motion only. A spinner inside never ends, and must not hold it open.
- Guard the action as well as the close. The button is still there while the dialog leaves, so a double click would act twice.
- If the action removes the element that opened the dialog, `returnFocus` names where focus goes. It is a function, so it is read
  when the dialog closes, against the page as it is then.
- With reduced motion there is no animation to wait for, and the dialog closes at once. Keep it under about 300ms otherwise: the
  person is waiting for the page.
- The same `leave` works for `Drawer`, which has no `returnFocus`: move focus yourself if its opener may be gone. Do not delay a `TimeoutDialog` or anything that signs a person out. Keeps: 2.1.2, 2.3.3,
  2.4.3.
- Checked in Chromium, Firefox and WebKit by `browser-tests/dialog-leaves-with-motion.browser.ts` in the Svelte package.

## Theme change transition

A short cross-fade when the theme changes, using the View Transition API. With `theme-picker`, turn on its `viewTransition`
option (`view-transition` on the custom elements, `ViewTransition` in Blazor): it does the check below, never transitions the first
apply on page load, and waits for the new stylesheet. For your own theme switch, wrap the apply step:

```js
function applyTheme(apply) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !reduce) document.startViewTransition(apply);
  else apply();
}
```

```css
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 200ms;
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none;
  }
}
```

- The theme is applied the same way either way; the transition only changes how the switch looks.
- Without the API, or under reduced motion, the theme changes at once. Keeps: 2.3.3.

## Spring motion

A spring eases a move more naturally than a fixed curve, and CSS can draw one with `linear()`. [spring-easing.mjs](spring-easing.mjs)
works it out from a damping ratio and a stiffness. Copy it, or run it for the six standard springs as custom properties:

```sh
node spring-easing.mjs > spring.css
```

The six are Material 3's "standard" springs, in two kinds:

| Spring            | Damping | Stiffness | Lasts | Use it for         |
| ----------------- | ------- | --------- | ----- | ------------------ |
| `spatial-fast`    | 0.9     | 1400      | 230ms | movement and size  |
| `spatial-default` | 0.9     | 700       | 325ms | movement and size  |
| `spatial-slow`    | 0.9     | 300       | 496ms | movement and size  |
| `effects-fast`    | 1       | 3800      | 150ms | colour and opacity |
| `effects-default` | 1       | 1600      | 231ms | colour and opacity |
| `effects-slow`    | 1       | 800       | 326ms | colour and opacity |

```css
@media (prefers-reduced-motion: no-preference) {
  .panel {
    transition:
      translate var(--spring-spatial-default-duration) var(--spring-spatial-default),
      background-color var(--spring-effects-default-duration) var(--spring-effects-default);
  }
}
```

- **Spatial** springs move and resize. Their damping is below 1, so they may pass the target a little and come back.
- **Effects** springs change colour and opacity. They are critically damped and never overshoot: a colour that overshoots is a
  different colour for a moment, and may not meet contrast.
- A duration belongs to its curve. Use the two properties together.
- Under reduced motion there is no transition, so the change is immediate. Keep a text state too: position and colour alone say
  nothing to a screen reader. Keeps: 1.4.1, 2.3.3.

## Terminal transcript

A record of commands and their output, as on an install page. Input lines are `<kbd>`, output lines `<samp>`, and the prompt is
CSS-generated text, so copying a command never copies the prompt.

```html
<pre
  class="code-block terminal"
  tabindex="0"
  aria-label="Installing the Svelte catalog"
><code><kbd>npm install @lilydesignsystem/svelte-headless</kbd>
<samp>added 1 package in 2s</samp></code></pre>
```

```css
.terminal kbd::before {
  content: "$ " / "";
}
```

- `content: "$ " / ""` gives the prompt an empty alternative text, so a screen reader does not read "dollar" before every command.
- The block scrolls inside itself (`tabindex="0"`, a name), not the page (WCAG 1.4.10).
- No typing effect. If you add one, it follows the animated-text rule: the full command is real text at rest, the effect is an
  `aria-hidden` copy, and under reduced motion there is none. Keeps: 1.3.1, 1.4.10, 2.3.3.

## Sources

- [WCAG 2.2: Pause, Stop, Hide (2.2.2)](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html),
  [Animation from Interactions (2.3.3)](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html),
  [Content on Hover or Focus (1.4.13)](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion),
  [scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations),
  [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)
- [Magic UI](https://magicui.design/) (the components these recipes answer), reviewed in
  [spec/lessons/magicui](../../../spec/lessons/magicui/index.md)

---

Lily™ and Lily Design System™ are trademarks.
