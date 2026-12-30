## Components

The canonical catalog of 674 components lives in [components.tsv](../components.tsv) — tab-separated rows of `slug	PascalCase	description`. Read that file for the full listing rather than maintaining a duplicate here.

Use the bin tools to query the catalog programmatically:

- `bin/list-components-as-kebab-case` — one slug per line
- `bin/list-components-as-pascal-case` — one PascalCase name per line

## Component patterns for file name and HTML tag

### Suffix → HTML Element Mapping

| Suffix      | Element      | Example                                                      |
| ----------- | ------------ | ------------------------------------------------------------ |
| article     | `<article>`  |                                                              |
| aside       | `<aside>`    | GrailLayoutLeftAside, GrailLayoutRightAside                  |
| button      | `<button>`   | Button, ToggleButton, SwitchButton                           |
| dialog      | `<dialog>`   | Dialog, AlertDialog, FileDialog                              |
| div         | `<div>`      | PinInputDiv, PasswordInputOrTextInputDiv                     |
| fieldset    | `<fieldset>` | Fieldset                                                     |
| figure      | `<figure>`   | Figure                                                       |
| footer      | `<footer>`   | Footer                                                       |
| header      | `<header>`   | Header                                                       |
| input       | `<input>`    | TextInput, DateInput, EmailInput                             |
| kbd         | `<kbd>`      |                                                              |
| mark        | `<mark>`     | Mark                                                         |
| list        | `<ol>`       | CheckList, TaskList (DoList/DontList use `<ul>`)             |
| list-item   | `<li>`       | CheckListItem, TaskListItem                                  |
| main        | `<main>`     | GrailLayoutCenterMain                                        |
| meter       | `<meter>`    | Meter                                                        |
| nav         | `<nav>`      | BreadcrumbNav, TreeNav                                       |
| option      | `<option>`   | Option, ThemeSelectOption                                    |
| picker      | `<div>`      | WheelPicker, CalendarRangePicker                             |
| picture     | `<picture>`  | Picture                                                      |
| progress    | `<progress>` | Progress                                                     |
| select      | `<select>`   | Select, ThemeSelect                                          |
| span        | `<span>`     | Flair, Character                                             |
| table       | `<table>`    | Table, DataTable, CalendarTable                              |
| table-thead | `<thead>`    | GanttTableThead (gantt-table only)                           |
| table-tbody | `<tbody>`    | GanttTableTbody (gantt-table only)                           |
| table-tfoot | `<tfoot>`    | GanttTableTfoot (gantt-table only)                           |
| table-tr    | `<tr>`       | GanttTableTr (gantt-table only)                              |
| table-th    | `<th>`       | TableTH, DataTableTH                                         |
| table-td    | `<td>`       | TableTD, DataTableTD                                         |
| table-head  | `<thead>`    | TableHead, DataTableHead, CalendarTableHead, KanbanTableHead |
| table-body  | `<tbody>`    | TableBody, DataTableBody, CalendarTableBody, KanbanTableBody |
| table-foot  | `<tfoot>`    | TableFoot, DataTableFoot, CalendarTableFoot, KanbanTableFoot |
| table-row   | `<tr>`       | TableRow, DataTableRow, CalendarTableRow, KanbanTableRow     |

## Component name patterns

- `*Bar` `*BarButton`
  - ActionBar ActionBarButton
  - MenuBar MenuBarButton
  - TabBar TabBarButton
  - TaskBar TaskBarButton
  - ToolBar ToolBarButton
- `Nest*` (one level of a hierarchy at a time, with a way back; `*BackButton` renders `<button>`)
  - NestNav NestList NestListItem NestButton NestBackButton
- `*Group` `*GroupItem`
  - SegmentGroup SegmentGroupItem
- `*Guide` `*GuideList` `*GuideListItem`
  - Tour TourList TourListItem
- `*List` `*ListItem`
  - CheckList CheckListItem
  - CollectionList CollectionListItem
  - ContentsList ContentsListItem
  - DescriptionList DescriptionListItem
  - DocumentList DocumentListItem
  - DoList DoListItem
  - DontList DontListItem
  - IconList IconListItem
  - PaginationList PaginationListItem
  - SectionList SectionListItem
  - StepList StepListItem
  - SummaryList SummaryListItem
  - ValidationList ValidationListItem
- `*Nav` `*List` `*ListItem`
  - AccordionNav AccordionList AccordionListItem
  - BreadcrumbNav BreadcrumbList BreadcrumbListItem
  - ChatNav ChatList ChatListItem
  - ContentsNav ContentsList ContentsListItem
  - PaginationNav PaginationList PaginationListItem
  - SectionNav SectionList SectionListItem
  - TreeNav TreeList TreeListItem
- `*Select` `*SelectOption`
  - ThemeSelect ThemeSelectOption
- `*Menu` `*MenuItem`
  - ContextMenu ContextMenuItem
  - Menu MenuItem
- `*Input` `*Link`
  - TelInput TelLink
  - EmailInput EmailLink
- `*RadioGroup` `*RadioInput` (a `<fieldset role="radiogroup">` holding native radios)
  - ColorRadioGroup ColorRadioInput
  - FiveFaceRatingRadioGroup FiveFaceRatingRadioInput
  - FiveStarRatingRadioGroup FiveStarRatingRadioInput
  - NetPromoterScoreRadioGroup NetPromoterScoreRadioInput
  - RedAmberGreenRadioGroup RedAmberGreenRadioInput
  - RedOrangeYellowGreenBlueRadioGroup RedOrangeYellowGreenBlueRadioInput
  - EmojiCharacterRadioGroup EmojiCharacterRadioInput
- `*Input` `*View`
  - PostalCodeInput PostalCodeView
  - MeasurementInstanceInput MeasurementInstanceView
- ContainerWith*
  - ContainerWithFixedWidth
  - ContainerWithFluidWidth
- Table sub-elements: `*TableHead` `*TableBody` `*TableFoot` `*TableRow` `*TableTH` `*TableTD`
  - Table TableHead TableBody TableFoot TableRow TableTH TableTD
  - CalendarTable CalendarTableHead CalendarTableBody CalendarTableFoot CalendarTableRow CalendarTableTH CalendarTableTD
  - DataTable DataTableHead DataTableBody DataTableFoot DataTableRow DataTableTH DataTableTD
  - KanbanTable KanbanTableHead KanbanTableBody KanbanTableFoot KanbanTableRow KanbanTableTH KanbanTableTD
- Table sub-elements (gantt uses HTML element names directly): `*TableThead` `*TableTbody` `*TableTfoot` `*TableTr` `*TableTh` `*TableTd`
  - GanttTable GanttTableThead GanttTableTbody GanttTableTfoot GanttTableTr GanttTableTH GanttTableTD

## Component composition patterns

### Form pattern: Form → Field → Input

```tsx
<Form
  label="Contact"
  onSubmit={handleSubmit}
>
  <Field
    label="Name"
    required
    error={errors.name}
  >
    <TextInput
      label="Name"
      value={name}
      onChange={setName}
    />
  </Field>
  <ErrorSummary title="Errors">
    <ul>...</ul>
  </ErrorSummary>
  <Button type="submit">Submit</Button>
</Form>
```

### Grail layout pattern

```tsx
<GrailLayout>
  <GrailLayoutTopHeader>...</GrailLayoutTopHeader>
  <GrailLayoutLeftAside>...</GrailLayoutLeftAside>
  <GrailLayoutCenterMain>...</GrailLayoutCenterMain>
  <GrailLayoutRightAside>...</GrailLayoutRightAside>
  <GrailLayoutBottomFooter>...</GrailLayoutBottomFooter>
</GrailLayout>
```

### Navigation pattern: Nav → List → ListItem

```tsx
<BreadcrumbNav label="Breadcrumb">
  <BreadcrumbList>
    <BreadcrumbListItem>
      <a href="/">Home</a>
    </BreadcrumbListItem>
    <BreadcrumbListItem current>Page</BreadcrumbListItem>
  </BreadcrumbList>
</BreadcrumbNav>
```

### Chart pattern: figure → graphic (+ data table)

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

### Tool-call pattern: ToolCall → name + status in the summary, input / output / error in the body

```tsx
<ToolCall status="running" open>
  {/* summary slot */}
  <ToolCallName>search_web</ToolCallName>
  <ToolCallStatus status="running">Running</ToolCallStatus>
  {/* body */}
  <ToolCallInput label="Input"><pre>{"query": "weather"}</pre></ToolCallInput>
  <ToolCallError>The tool timed out.</ToolCallError>   {/* role="alert": open the call on error */}
</ToolCall>
```

### Chat input pattern: ChatComposer

`<ChatComposer label sendLabel stopLabel value busy onSend onStop />` — Enter sends, Shift+Enter inserts a line
break, Enter during IME composition is ignored; one button is send, or stop while `busy`. Put attachments or a
model picker in the default slot; show the conversation with `ChatNav`/`ChatList`/`ChatMessage`; announce a
streaming reply with `StreamingText`.

### Choice-chip pattern: RadioGroup / CheckboxGroup + real inputs

Chips that pick one option or several are a _look_, not a new component: use `RadioGroup` (one choice) or
`CheckboxGroup` (several), with a real input inside each label, and let CSS draw the chip. The inputs keep form
submission, `required`, form reset, keyboard (arrows within a radio group, Tab between checkboxes) and the accessible
name for free.

```tsx
<RadioGroup label="Delivery">
  <label class="choice-chip">
    <input
      type="radio"
      name="delivery"
      value="post"
    />{" "}
    Post
  </label>
  <label class="choice-chip">
    <input
      type="radio"
      name="delivery"
      value="collect"
    />{" "}
    Collect
  </label>
</RadioGroup>
```

Style the label (`:has(input:checked)` for the selected state, `:has(input:focus-visible)` for the focus ring) and
hide the input visually without removing it — clip it, never `display: none` or `hidden`, which take it out of the
form and the accessibility tree. For removable chips, use `TagInputDiv`.

#### Known limitations: disabled and look-alike controls

A choice chip is still a native radio or checkbox, not a button. Use the input's native `disabled` state when the
choice is unavailable; style the label with `:has(input:disabled)`. Do not replace it with a button or a generic element,
because that loses form submission, reset and the radio/checkbox keyboard model. The visible label supplies the input's
accessible name; an icon-only choice needs an `aria-label` on the input. A visually hidden input must remain in the
accessibility tree and tab order, so never use `display: none` or `hidden`.

### Conditional question pattern: RadioGroup → a follow-up after one answer

A composition of `RadioGroup` and a `Field`, not a component: a follow-up question shown only for one answer, such as "Which
medicine?" after "Yes". Recipe: `recipes/radio-group/conditional-question.html`.

- The follow-up sits straight after that answer's label, inside the group, so it is read and tabbed to next; toggle it with
  `hidden`.
- One simple question only (GOV.UK's research); anything more is its own page.
- A hidden follow-up's answer is left out when the form is saved, so an answer the person took back is never sent.
- Offer "Not sure" beside "Yes" and "No" where a person may not know, and keep "No" distinct from no answer.
- For checkboxes, use `AccordionCheckbox`.

### Summary card pattern: Card → title + header actions + SummaryList

A composition of `Card` and `SummaryList`, not a component: the card title, optional header actions, and a summary list in the body.

```tsx
<Card>
  <h3>Personal details</h3>
  <a href="/name">
    Change<ScreenReaderSpan>{"\u00a0"}name</ScreenReaderSpan>
  </a>
  <SummaryList label="Personal details">
    <SummaryListItem>…</SummaryListItem>
  </SummaryList>
</Card>
```

- Each action's accessible name says what it changes ("Change name"), through consumer-supplied text in a `ScreenReaderSpan`
  that starts with a no-break space: a plain space, before or inside the span, is lost from the text Orca reads.
- Action targets are at least 24 by 24 CSS pixels, or spaced (WCAG 2.5.8).
- A missing value links to the question that answers it, not to a "Change" link.
- Earlier answers are pre-filled when the user returns through a change link (WCAG 3.3.7).
- Card titles are short and unique; header actions are about two words each, two or three at most.

### Logo slot pattern

A composition, not a component: the adopter's own mark in a link to the home page, at the start of the page header. Lily ships no
logo.

```html
<a
  href="/"
  data-lily-logo
>
  <svg
    role="img"
    aria-label="Example Organisation"
    viewBox="0 0 160 40"
  >
    …
  </svg>
</a>
```

- The accessible name is the organisation's name (`<img alt>` or `<svg role="img" aria-label>`), never "logo". A linked logo names
  the organisation and so, by convention, the home page it leads to; keep the visible text, if any, inside the name (WCAG 2.5.3).
- A logotype is exempt from text contrast (WCAG 1.4.3); the page around it is not.
- Each theme's shared "Logo slot" section reads `--lily-logo-clear-space` (padding around the mark) and `--lily-logo-min-size` (its
  smallest inline size). Both are unset by default and set by the adopter or a theme, because national and local guidelines
  disagree on clear space; Lily hard-codes none.
- Never put a body's logo, crest or mark in a theme ([visual-identity.md](visual-identity.md)).
- Example: `pages/logo-slot.html` in the HTML examples app, with `e2e/logo-slot.spec.ts`.

### Whole-card link pattern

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

### Whole-item link pattern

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

### Several wheels pattern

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

### Patient banner pattern

A labelled `<section aria-label>` holding a `dl` of consumer-supplied items: two identifiers (name and date of birth, then the national identifier shown with its `-view` component), age (`age-view`), gender and allergies (`allergy-record-list`, whose status is never blank). No field truncated or hidden at a narrow width; a missing value is the consumer's words, never a dash; a deceased patient has `data-deceased` and a visible line of text, never colour alone. A flag ("Interpreter needed: Welsh") is a text badge with the staff instruction shown under it, never in a tooltip only; an expired one says "expired" in words. Not a component and not named `patient-header` (the suffix table maps `-header` to `<header>`). Details: [`medical-banner`](../components/medical-banner/index.md); example `/patient-banner` in the SvelteKit app, checked at 320px by `e2e/patient-banner.spec.ts`.

### Table pattern: Table → Head/Body → Row → TH/TD

```tsx
<DataTable label="Users">
  <DataTableHead>
    <DataTableRow>
      <DataTableTH>Name</DataTableTH>
    </DataTableRow>
  </DataTableHead>
  <DataTableBody>
    <DataTableRow>
      <DataTableTD>Item</DataTableTD>
    </DataTableRow>
  </DataTableBody>
</DataTable>
```

### Mobile bottom navigation pattern: NavigationMenu fixed to the bottom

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

### Administration screen compositions (added 2026-12-17)

Ten compositions of catalog components for staff tools (the Roadmaps trackers' "Reusable layouts and editing patterns";
tasks.md P96-T13, T14, T17, T18, T25; `ErrorNotice` and `PasswordlessSignIn` added 2026-12-30), not components: the catalog stays at 674. Each is a Svelte file in
`lily-design-system-svelte-sveltekit-examples/src/lib/compositions/`, an HTML recipe, and an example page with a spec run in
Chromium, Firefox and WebKit. Every word, count and plural is the caller's; the app keeps its data, permissions and rules.

#### PageHeader and StickyFooter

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

#### AppShell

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

#### ErrorNotice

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

#### PasswordlessSignIn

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

#### SearchableChecklist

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

#### PeoplePicker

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

#### RecordComparison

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

#### UnsavedChanges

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

#### ChangeSummary

```svelte
<ChangeSummary
  label="What changes"
  {changes}
/>
```

- An ordered list of named changes; an addition, a removal and a reorder are words, never colour alone.
- An action sits in its row and its name ends with the thing it acts on (a `ScreenReaderSpan`). For terms with their values,
  use `SummaryList`. Recipe: `summary-list/change-summary`.

#### LoadingList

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
