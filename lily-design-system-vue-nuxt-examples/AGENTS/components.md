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

### More compositions

Read [compositions.md](compositions.md) before you build one of these:

- **Chart**: the graphic is the only thing in `role="img"`; its data table is a sibling, and the surface a keyboard steps through.
  Never `role="application"`.
- **Whole-card link** and **whole-item link**: one real link stretched over a `card` or an `<li>`; never an `<a>` round the whole.
- **Several wheels**: one `wheel-picker` per part of a value, in a `fieldset` that names the whole.
- **Mobile bottom navigation**: a `navigation-menu` of links, not a tab bar, that sets `--lily-fixed-bar-block-end`.
- **Administration screens**: `PageHeader`, `StickyFooter`, `AppShell`, `ErrorNotice`, `PasswordlessSignIn`, `SearchableChecklist`,
  `PeoplePicker`, `RecordComparison`, `UnsavedChanges`, `ChangeSummary`, `LoadingList` and `RecordTable`.
