# Compositions

Larger arrangements of catalog components, with their rules. They are not components, so the catalog stays at 674. This page is
read on demand: [components.md](components.md) has the naming rules, the everyday patterns and an index of these.

## Chart pattern: figure → graphic (+ data table)

The seventeen chart components (every `*-chart` slug, plus `heatmap-chart-with-year-of-days`) share one shape. The graphic is the only thing inside `role="img"`; the
accessible table is a **sibling**, because `role="img"` makes its descendants presentational.

```tsx
<GaugeChart
  label="Speed: 72 of 100"
  dataTable={<table>…</table>}
>
  <svg viewBox="0 0 120 80">…</svg>
</GaugeChart>
// <figure class="gauge-chart">
//   <div class="gauge-chart-graphic" role="img" aria-label="…"><svg>…</svg></div>
//   <div class="gauge-chart-data-table"><table>…</table></div>   (only when supplied)
// </figure>
```

Point-by-point exploration (decided 2026-12-13, [lessons/human-kit-ui](../spec/lessons/human-kit-ui/index.md) item 7): never
`role="application"`, and no focusable points inside `role="img"` (its descendants are presentational). The data table is the
stepping surface: its rows take a roving tab stop (Up, Down, Home, End) and the focused row sets `data-active` on its point in the
graphic for the consumer's CSS. Screen-reader test plan: VoiceOver with Safari, NVDA with Firefox, JAWS with Chrome; the graphic is
read once by its label, the table is one tab stop, each row is read with its headers, reading mode stays on, and at 320px the table
scrolls in its own region.

## Whole-card link pattern

A composition, not a component: one link, in the card's heading, makes the whole `card` its target. The link carries
`data-lily-card-link`; the themes' shared "Whole-card link" section stretches its `::after` over the card, keeps other
links, buttons and fields inside the card above it, and draws the focus ring round the card.

```html
<div class="card">
  <h3>
    <a
      href="/appointments/2026-11-24"
      data-lily-card-link
      >Physiotherapy, 24 November</a
    >
  </h3>
  <p>10:30 at Riverside Health Centre, with Sam Okoro.</p>
  <button
    class="button"
    type="button"
  >
    Add to calendar
  </button>
</div>
```

- The link's text is the card's name, so a screen reader hears one short link, not the whole card read out as a link.
- With `card`'s own heading, pass `href` and `wholeCardLink` (`whole-card-link` in Web Components; `Href` and
  `WholeCardLink` in Blazor); in HTML, Nunjucks and Alpine, whose card has no heading, write the heading yourself as above.
- Recipe: `recipes/card/whole-card-link.html`; example `pages/whole-card-link.html` in the HTML examples app, with
  `e2e/whole-card-link.spec.ts`.

## Whole-item link pattern

A composition, not a component: one link, in a list item's heading, makes the whole `<li>` its target. It is the
whole-card link for a list of rows, such as clinic sessions, appointments or messages. The link carries
`data-lily-item-link`; the themes' shared "Whole-item link" section stretches its `::after` over the item, keeps other
links, buttons and fields inside the item above it, and draws the focus ring round the item.

```html
<ul class="collection-list">
  <li class="collection-list-item">
    <h3>
      <a
        href="/sessions/2026-12-15-morning"
        data-lily-item-link
        >Children's routine immunisations, morning</a
      >
    </h3>
    <p>8am to 5pm. <a href="/series/childrens-routine-immunisations">Recurring session</a></p>
    <p><a href="/locations/four-elms">Four Elms Medical Centre</a></p>
    <p><strong class="tag">To do: 21 of 87</strong></p>
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
    >
      …
    </svg>
  </li>
</ul>
```

- Use a real list (`ul` or `ol`), so a screen reader says how many items there are; the item is the `<li>`.
- One item link per item. Its text is the item's name, so a screen reader hears one short link, not the whole row
  read as a link; times, details and status tags stay outside it.
- Other links in the item (a series, a location) keep their own targets and their own tab stops. An item whose
  nested list has item links of its own is not stretched, so each nested item stays its own target.
- A chevron or other arrow is decoration: `aria-hidden="true"`, mirrored for right-to-left in the consumer's CSS.
- Never wrap the whole item in an `<a>`: links inside it would be nested links, which HTML does not allow.
- With `collection-list-item`'s own heading, pass `href` and `wholeItemLink` (`whole-item-link` in Web Components;
  `Href` and `WholeItemLink` in Blazor; `wholeItemLink` in the Nunjucks macro); in HTML and Alpine, write the link
  yourself as above.
- Recipe: `recipes/collection-list/whole-item-link.html`; example `pages/whole-item-link.html` in the HTML examples
  app, with `e2e/whole-item-link.spec.ts`. Source: DHCW's session row (`nhsw-session-row`), whose title stretches
  only when the row has no location link; here it stretches in both cases.

## Several wheels pattern

A composition, not a component: one value asked for in parts, such as a time, with one `WheelPicker` per part inside a
`Fieldset` whose legend names the whole value.

```tsx
<Fieldset legend="Appointment time">
  <WheelPicker
    label="Hours"
    options={hours}
    bind:value={hour}
    name="hour"
  />
  <WheelPicker
    label="Minutes"
    options={minutes}
    bind:value={minute}
    name="minute"
  />
</Fieldset>
```

- The legend names the whole value; each wheel's `label` names its part. Tab moves between the parts.
- The order of the parts, the 12- or 24-hour clock and every label are the consumer's, as for `date-field`.
- Each part is its own form field; join them in the consumer's code. A form reset puts every wheel back.
- For a date a person knows by heart, prefer `date-field`, which can be typed; a wheel suits a short range skimmed by feel.
- `date-time-picker` keeps its native `<select>` time controls; see [spec/date-time-picker](../spec/date-time-picker/index.md).
- Example: `/time-wheels` in the SvelteKit examples app, with `e2e/time-wheels.spec.ts`.

## Mobile bottom navigation pattern: NavigationMenu fixed to the bottom

A composition on `navigation-menu`, not a component: on a narrow viewport the app's main navigation becomes a bar fixed to
the bottom of the viewport. It is navigation, so its items are real links in a `<nav>`, not a `tab-bar` tablist; use
`tab-bar` only when the items switch panels on the same page.

```tsx
<NavigationMenu
  label="Main navigation"
  class="bottom-navigation"
>
  <ul>
    <li>
      <a
        href="/"
        aria-current="page"
      >
        Home
      </a>
    </li>
    <li>
      <a href="/appointments">Appointments</a>
    </li>
    <li>
      <a href="/messages">Messages</a>
    </li>
    <li>
      <a href="/account">Account</a>
    </li>
  </ul>
</NavigationMenu>
```

- At most five items; move the rest to a "More" page or the page's own menu.
- Every item has visible text, not an icon alone; an icon beside the text is decorative (`aria-hidden="true"`).
- The current item's link carries `aria-current="page"`.
- The consumer's CSS fixes the bar (`position: fixed; inset-block-end: 0`) only on narrow viewports, with a `rem` breakpoint,
  and sets `--lily-fixed-bar-block-end` on the root (`:root` or `html`) to the bar's block size, so the themes' "Focus not
  obscured" section turns it into `scroll-padding-block` and a focused control is never hidden behind the bar (WCAG 2.2 SC
  2.4.11). Unset it where the bar is not fixed.
- Targets are at least 24 by 24 CSS pixels (WCAG 2.5.8), and the bar respects `env(safe-area-inset-bottom)`.
- Source: the DHCW Design System's mobile bottom navigation ([spec/dhcw-design-system-lessons](../spec/lessons/dhcw-design-system/index.md), catalog gaps).

## Administration screen compositions (added 2026-12-17)

Ten compositions of catalog components for staff tools (the Roadmaps trackers' "Reusable layouts and editing patterns";
tasks.md P96-T13, T14, T17, T18, T25; `ErrorNotice` and `PasswordlessSignIn` added 2026-12-30), not components: the catalog stays at 674. Each is a Svelte file in
`lily-design-system-svelte-sveltekit-examples/src/lib/compositions/`, an HTML recipe, and an example page with a spec run in
Chromium, Firefox and WebKit. Every word, count and plural is the caller's; the app keeps its data, permissions and rules.

### PageHeader and StickyFooter

```svelte
<PageHeader>
  {#snippet heading()}<h1>Edit the cardiac care roadmap</h1>{/snippet}
  {#snippet primary()}<Button>Publish</Button>{/snippet}
  {#snippet secondary()}<Button>Preview</Button><Button>Archive</Button>{/snippet}
</PageHeader>
<StickyFooter
  pinned={tall}
  noticesLabel="Notices"
  onmeasure={(size) => (footerSize = size)}
>
  {#snippet actions()}<Button type="submit">Save changes</Button>{/snippet}
</StickyFooter>
```

- One native heading (or `SectionHeading`, levels 2 to 6) and one tab stop per action, in source order at every width; a
  container query stacks the parts, nothing is rendered twice or moved by script.
- The footer collapses when empty, scrolls growing notices in a named region with a tab stop, and is pinned only on a tall
  screen. The app sets `--lily-fixed-bar-block-end` from `onmeasure`, and while pinned the footer scrolls a focused control
  out from under it, in WebKit too (WCAG 2.4.11, 2.4.12). Recipes: `header/page-header`, `footer/sticky-footer`.

### AppShell

```svelte
<AppShell
  skipLabel="Skip to main content"
  navigationLabel="Main"
  menuLabel="Menu"
  foldLabel="Fold the menu"
  desktop={wide}
  navigationWidth={saved}
  headerBlockSize={headerSize}
  bind:folded
>
  {#snippet header(menuButton)}<Header>{@render menuButton()}</Header>{/snippet}
  {#snippet navigation()}<ul><li><a href="/roadmaps">Roadmaps</a></li></ul>{/snippet}
  <h1>Roadmaps</h1>
</AppShell>
```

- Skip link first, then the banner, a labelled `navigation-menu` in a foldable column (desktop) or a modal `drawer`
  (narrow), `main`, an optional labelled `sidebar` for complementary content only, and the footer, each landmark once.
- The app supplies the saved width, the media queries and the measured bar sizes; the shell never reads storage.
- Focus survives the desktop-to-drawer change: to the menu button going narrow, to the same link going wide. Recipe:
  `sidebar/app-shell`.
- Without a `header` snippet the shell draws its own top bar: the menu button (an icon named by `menuLabel`), then
  `brand`, then `end`; `headerLabel` names it. Example `/app-shell-top-bar`.

### ErrorNotice

```svelte
<ErrorNotice
  bind:this={notice}
  title={heading}
  {errors}
/>
```

- Over `error-summary`: nothing until there is a `message`, `errors` or children; a `{ text, href }` error links to its field.
- The heading is the caller's (`errorSummaryMessages(pack)`); call `focus()` after a failed submit. Recipe:
  `error-summary/error-notice`.

### PasswordlessSignIn

```svelte
<PasswordlessSignIn
  bind:email
  {status}
  {error}
  {providers}
  {messages}
  onsubmit={send}
/>
```

- An email field for a one-time link, optional single sign-on providers, and a confirmation once `status` is `"sent"`.
  The app sends, validates and sets `status`; every word is in `messages`.
- Every failed attempt moves focus to the error notice, even with the same words; the confirmation takes focus when the
  link is sent. Recipe: `form/passwordless-sign-in`.

### SearchableChecklist

```svelte
<SearchableChecklist
  {items}
  bind:selected
  legend="Roadmaps"
  searchLabel="Search roadmaps"
  clearLabel="Clear"
  emptyText="There are no roadmaps yet."
  noMatchesText="No roadmaps match."
  status={(c) => words(c)}
/>
```

- Ticked ids are kept apart from the visible results: a choice the search hides stays ticked and is still submitted.
- An empty collection and no matches say different things; the counts go to the caller's `status` function.
- Clearing, by button or Escape, keeps focus in the search field; below `searchFrom` items there is no search. Recipe:
  `check-list/searchable-checklist`.

### PeoplePicker

```svelte
<PeoplePicker
  {people}
  bind:value
  label="Roadmap lead"
  chooseText="Choose a person"
  optionLabel={(p) => `${p.name}, ${p.detail}`}
  error={assignError}
/>
```

- A native `select` for a short list, a `combobox` from `longFrom` people; the value is an opaque id, never a name.
- Each choice carries its distinguishing text, so two people with one name are two named options.
- A failed assignment keeps the choice and the caller's error, linked by `aria-describedby` with `aria-invalid`.

### RecordComparison

```svelte
<RecordComparison
  {fields}
  sources={[mine, theirs]}
  choose
  bind:choices
  emptyText="No value"
/>
```

- One `diff` per field, under a visible heading; each side is a `dl` of source then value, so a narrow container stacks
  them and the reading order stays label, value, label, value.
- Each radio is named by its source and the field and described by its value; choices and focus survive a resize.
- An empty value is the caller's words, never a blank or a dash; a value keeps its `lang`. Recipe: `diff/record-comparison`.

### UnsavedChanges

```svelte
<UnsavedChanges
  label="Unsaved changes"
  message={statusWords}
  state={saveState}
>
  <Button
    disabled={saving}
    disabledFocusable
    aria-busy={saving}>Publish changes</Button
  >
</UnsavedChanges>
```

- A labelled region, not `action-bar` (a toolbar for a selection): each button is its own tab stop.
- Only the message is live (`role="status"`), so saving, failure and retry are said once each.
- A busy button is `aria-disabled`, never native `disabled`, so focus stays on it. Recipe: `button/unsaved-changes`.

### ChangeSummary

```svelte
<ChangeSummary
  label="What changes"
  {changes}
/>
```

- An ordered list of named changes; an addition, a removal and a reorder are words, never colour alone.
- An action sits in its row and its name ends with the thing it acts on (a `ScreenReaderSpan`). For terms with their values,
  use `SummaryList`. Recipe: `summary-list/change-summary`.

### LoadingList

```svelte
<LoadingList
  {loading}
  {items}
  label="Roadmaps"
  loadingText="Loading roadmaps."
  readyText={(n) => loaded(n)}
  emptyText="There are no roadmaps yet."
>
  {#snippet item(roadmap)}<Card>…</Card>{/snippet}
  {#snippet empty()}<EmptyState>…</EmptyState>{/snippet}
</LoadingList>
```

- One status line, in the DOM in every state, says loading, loaded and empty once each; the `skeleton` placeholders are
  `aria-hidden`, in the caller's count and columns.
- `RecordTable` renders a list as a table or as cards, one of them only, chosen by `view` or by a ResizeObserver on its
  wrapper (`tableFrom`, in rem); a focused row link keeps its row across the change. Recipes: `skeleton/loading-list`,
  `table/narrow-cards`.
