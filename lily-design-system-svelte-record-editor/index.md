# RecordEditor (Svelte helper)

A headless Svelte 5 editor for one record, such as a roadmap or an item: its fields in a form, a **local draft** that
returns only what the person changed, and a **modal dialog** to open it in, centred or as a side panel. It never
reads or writes a data source. Done stages a patch; saving it is the caller's separate, confirmed action.

The single source of truth is [spec/index.md](./spec/index.md); this file is the human-readable guide. The
design comes from the Roadmaps staff editor specification
(a draft of 2026-12-14),
which takes its ideas, not its code, from SVAR Editor.

## Install

```sh
npm install @lilydesignsystem/svelte-record-editor
```

## Quick start

```svelte
<script lang="ts">
  import {
    RecordEditor,
    RecordEditorDialog,
    createRecordDraft,
    required,
    maxCodePoints,
    type RecordDraft,
    type RecordField,
  } from "@lilydesignsystem/svelte-record-editor";

  type Key = "shortName" | "title" | "statusLabel" | "vision";
  const fields: RecordField<Key>[] = [
    { key: "shortName", kind: "fixed", label: "Short name" },
    {
      key: "title",
      kind: "text",
      label: "Product name",
      validate: [required("Enter a product name"), maxCodePoints(80, "Use 80 characters or fewer")],
    },
    { key: "statusLabel", kind: "text", label: "Status" },
    { key: "vision", kind: "paragraph", label: "Vision", attributes: { rows: 6 } },
  ];

  let { roadmap, stage } = $props();
  let open = $state(false);
  let draft: RecordDraft<Key> | undefined = $state();

  function edit() {
    // A fresh draft on an explicit open only; a refresh of `roadmap` never replaces it.
    draft = createRecordDraft(fields, roadmap);
    open = true;
  }
</script>

<button
  type="button"
  onclick={edit}>Edit product details</button
>

<RecordEditorDialog
  bind:open
  heading="Product details"
  closeLabel="Close"
  placement="side"
  onrequestclose={() => (open = false)}
>
  {#if draft}
    <RecordEditor
      {draft}
      label="Product details"
      confirmLabel="Done"
      cancelLabel="Cancel"
      onconfirm={({ patch, base }) => {
        if (Object.keys(patch).length) stage(patch, base); // no network write here
        open = false;
      }}
      oncancel={() => (open = false)}
    />
  {/if}
</RecordEditorDialog>
```

Every word is the consumer's: labels, hints, messages, button text. The package ships no English.

## Three pieces

| Export                              | What it does                                                                                                                            |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `createRecordDraft(fields, values)` | The draft controller, with no framework and no DOM: `opened`, `draft`, `change`, `confirm`, `cancel`, `reset`, `subscribe`, `snapshot`. |
| `RecordEditor`                      | The form body: one labelled control per field, hints and errors linked, focus on the first invalid field, Done and Cancel.              |
| `RecordEditorDialog`                | The surface: a modal `<dialog>` with a heading and a close button that _requests_ closing with a reason and returns focus.              |

Use the draft alone (in a test, or in another framework), the form alone (inline on a page), or the two together.

## Field kinds

A closed set. A field descriptor cannot name an arbitrary component or write a dotted path into a domain object.

| Kind                  | Control                                                                   | Equality                       |
| --------------------- | ------------------------------------------------------------------------- | ------------------------------ |
| `text`                | `<input type="text">`, trimmed by default                                 | after trimming                 |
| `paragraph`           | `<textarea>`                                                              | exact                          |
| `number`              | `<input type="number">`, any step; half a number is `badInputMessage`     | by amount (`1.50` is `1.5`)    |
| `date`                | `<input type="date">`; an unreadable date is `badInputMessage`            | exact (`YYYY-MM-DD`)           |
| `time`                | `<input type="time">`; half a time is `badInputMessage`                   | exact (`HH:MM`)                |
| `email`, `url`, `tel` | an `<input>` of that type, trimmed by default                             | after trimming                 |
| `checkbox`            | one checkbox with its label beside it; `"true"`, or `""` when not ticked  | ticked or not                  |
| `choice`              | `<select>` of `options`; a retired value stays shown with `unlistedLabel` | exact                          |
| `set`                 | a `<fieldset>` of checkboxes over `options` (organisations)               | order ignored                  |
| `list`                | the `custom` snippet (tags)                                               | order counts                   |
| `group`               | a `<fieldset>` around the fields that are `partOf` it                     | — (no value)                   |
| `custom`              | the `custom` snippet (an outline)                                         | exact, or the field's `equals` |
| `fixed`               | read-only text; never validated or patched                                | —                              |

`set` and `list` values are one item per line (`itemsOf`, `valueOf`).

### Numbers, true and false

A draft holds strings. `toValues` and `toRecord` turn your own values into them and back:

```js
const draft = createRecordDraft(fields, toValues(fields, { dose: 0, agreed: false, seen: null }));
// On confirm:
save(toRecord(fields, result.patch)); // { dose: 1.5, agreed: true }
```

- A `number` is a number, a `checkbox` is true or false, a `set` or `list` is an array, and the rest is text. A blank number, date
  or time is `null`. Text is accepted for every kind, so a decimal your database gives as `"12.50"` needs no change.
- What cannot be held throws: `NaN`, a `Date`, or a whole number too long to be exact. A long number is an identifier: make it
  `text`.
- Give `number`, `date` and `time` fields a `badInputMessage`. Without one, half a number is an error in your code at confirm, not
  a blank that is saved.
- The browser shows a number in its reader's own format, with a decimal comma where that is usual; the value always has a point.
- `required(message)` on a checkbox means it must be ticked. Nothing checks an email, an address or a telephone number for you:
  add a `validate`.
- A focused number field can change when the mouse wheel turns. For a dose, where a slip matters, consider `text` with
  `attributes: { inputmode: "decimal" }` and your own `validate`.
- A read-only `checkbox` is shown in your words: `options: [{ value: "true", label: "Yes" }, { value: "", label: "No" }]`.

## Follow-up questions

A field with `visibleWhen` shows only while its rule on the draft is true:

```ts
const fields = [
  { key: "takes", kind: "choice", label: "Do you take any medicines?", options: yesNo },
  {
    key: "medicine",
    kind: "text",
    label: "Which medicine?",
    visibleWhen: (draft) => draft.takes === "yes",
    validate: required("Enter the medicine"),
  },
];
```

- A hidden field is not drawn, validated or patched, and has no error. Its draft is kept, so a change of mind loses nothing.
- Rules are read in field order and see a hidden field as `""`, so a follow-up of a hidden follow-up is hidden too. Depend on
  fields that come earlier. Validators see a hidden field as `""` as well.
- **A value saved earlier stays saved.** When the answer goes from "Yes" to "No", the patch says only that; if the medicine on
  the record should go too, clear it where you stage the patch. `draft.hidden` lists the hidden keys.
- Put the follow-up straight after its question, and ask one simple thing; anything more is its own page.

## Several values under one question

A `group` holds fields that answer one question together, such as a start and an end time:

```js
const fields = [
  {
    key: "hours",
    kind: "group",
    label: "Opening hours",
    validate: (_value, { draft }) =>
      draft.start && draft.end && draft.end <= draft.start
        ? "The end must be after the start"
        : undefined,
  },
  {
    key: "start",
    kind: "time",
    label: "From",
    partOf: "hours",
    badInputMessage: "Enter a real time",
  },
  { key: "end", kind: "time", label: "To", partOf: "hours", badInputMessage: "Enter a real time" },
];
```

- The group is a `<fieldset>` with its label as the `<legend>`. It comes first, with its parts straight after it, or the draft throws.
- Each part is an ordinary field of any kind but `group`, with its own label, rules and place in the patch: change the end, and
  the patch has only `end`. The group has no value and is never patched.
- A rule between the parts goes on the group's `validate`, which sees the whole draft. Its one error is shown under the legend,
  each part is marked invalid and described by it, and focus goes to the first part.
- `visibleWhen` and `readOnly` on the group cover its parts. `sections` and the `fields` of `RecordEditorFields` name the group only.

## Read-only fields

`readOnly: true` on a field shows its label and value as selectable text (`record-editor-value`) with no control, for a field
this person may see but not change. The rest of the form works as usual.

- It is not validated or patched, `draft.change` ignores it, `focusFirst()` skips it, and `draft.reject()` throws on it, since
  the person could not fix the error. Other fields' rules and validators still see its value.
- A `choice` shows its option's label, a `set` its chosen options as a list. A `custom` or `list` field is drawn whole by its
  drawer, which is told `readOnly`: draw the label and the value as text.
- It is a courtesy, not a permission check: the server decides who may change what.

## Sections

`sections` groups the fields under legends. It changes only what is drawn: the draft, its patch and its validation are the
same with and without it.

```svelte
<RecordEditor
  {draft}
  label="Edit visit"
  confirmLabel="Done"
  cancelLabel="Cancel"
  sections={[
    { key: "person", legend: "About the person", fields: ["name", "born"] },
    { key: "medicines", legend: "Medicines", fields: ["takes", "medicine"], collapsible: true },
  ]}
/>
```

- A section is a `<fieldset>` with a `<legend>`; with `collapsible` it is a `<details>`, closed unless `open`, so it opens and
  closes by mouse, Enter and Space and is found by the browser's own find-in-page.
- Together the sections hold every field once, in the draft's order, or the editor throws: a field left out would never be
  seen, and "the first invalid field" must be the first one on screen.
- A closed section keeps its drafts and errors. An invalid confirmation, or `reject()`, opens every section with an error;
  `focusField` opens the one it needs. A section in error has `data-invalid`.
- A section whose every field is hidden by `visibleWhen` is not drawn.
- Do not close a section that holds something the person must answer: they may never open it.

## In your own form

`RecordEditorFields` is the fields and their errors alone, with no `<form>`, buttons or error summary, for a form you already
have. `RecordEditor` draws its own fields with it, so they look and behave the same.

```svelte
<script>
  let fields;
  function onsubmit(event) {
    event.preventDefault();
    const result = fields.confirm(); // shows the errors and focuses the first
    if (result.kind === "done") save(result.patch);
  }
</script>

<form
  {onsubmit}
  novalidate
>
  <RecordEditorFields
    bind:this={fields}
    {draft}
  />
  <button type="submit">Save</button>
</form>
```

| Prop                                                                                                               | Type             | Purpose                                                                               |
| ------------------------------------------------------------------------------------------------------------------ | ---------------- | ------------------------------------------------------------------------------------- |
| `draft`                                                                                                            | `RecordDraft<K>` | Required.                                                                             |
| `fields`                                                                                                           | `readonly K[]`   | Only these fields, in the draft's order: one column or step of a form. Default: all.  |
| `idPrefix`                                                                                                         | `string`         | The start of every control's id, `{idPrefix}-{key}`. Default: unique to the instance. |
| `custom`, `adjacent`, `errorPrefix`, `requiredText`, `optionalText`, `counter`, `readOnly`, `sections`, `children` |                  | As on `RecordEditor`.                                                                 |
| `class`, rest                                                                                                      |                  | Onto the root `<div class="record-editor-fields">`.                                   |

Methods: `confirm()`, `reject(errors, formErrors?)`, `badInput()`, `focusField(key)`, `focusFirst()`, `fieldId(key)`, `openErrors()`.

- Put `novalidate` on your form, so the browser's own messages do not appear beside the editor's.
- The controls have no `name`: a native submission does not carry them. Send the patch.
- Several may share one draft, each with its own `fields`: they show the same values and errors. Confirm the draft once:
  `draft.confirm({ badInput: [...a.badInput(), ...b.badInput()] })`, then `focusField(result.first)` on each; the one that
  draws the field takes focus.
- An error of the form as a whole has no field here: show the result's `formErrors` in your own form, and focus it.
- A field that none of them draws is still validated, so its error would be seen by nobody: draw them all.

## In a dialog of your own

`RecordEditorDialog` is a convenience. `RecordEditor` works as well in the dialog your app already has, such as the `Dialog` of
`@lilydesignsystem/svelte-headless`:

```svelte
<script>
  let open = $state(false);
  let pending = $state(false);
  let draft = $state();

  function edit() {
    draft = createRecordDraft(fields, record); // a fresh draft on each opening
    open = true;
  }

  async function save({ patch }) {
    const formErrors = await send(patch); // your words, if it could not be saved
    if (formErrors) return { formErrors };
    open = false;
  }
</script>

<Dialog
  bind:open
  dismissible={!pending}
  aria-labelledby="edit-heading"
>
  <h2 id="edit-heading">Edit contact details</h2>
  <RecordEditor
    {draft}
    label="Contact details"
    confirmLabel="Save"
    cancelLabel="Cancel"
    onconfirm={save}
    oncancel={() => (open = false)}
    bind:pending
  />
</Dialog>
```

- **Closing is the dialog's job.** The editor handles no Escape. Close on `oncancel`, and hold the dialog open while `pending`,
  or an Escape hides a save that may still fail.
- **Focus.** The dialog must move focus to the first field on opening and give it back to the opener on closing. `Dialog` does.
- **Warnings go inside the dialog, or in a modal of their own.** A modal is drawn above the whole page, and the page behind it
  cannot be used. A message your app puts at the end of `<body>`, as many toast and portal libraries do, is under the dialog
  whatever its `z-index`. For a failed save, return `formErrors`: the editor shows them in the form and moves focus there.

## What Done returns

`{ kind: "done", patch, base }`: `patch` has only the fields that changed, `""` for a deliberate clear of a populated
field; `base` has their opening values, for conflict review. An unchanged edit has an empty patch: stage nothing.
An invalid confirmation returns `{ kind: "invalid", first, errors }` and focus is already on `first`.

## A save that takes time

Return a promise from `onconfirm`. Until it settles the editor is busy: pressing Save again, Enter or Cancel does nothing,
and focus stays where it is. Resolve it with what became of the save.

```svelte
<script>
  let pending = $state(false);

  async function save({ patch }) {
    const response = await fetch("/api/record", { method: "PATCH", body: JSON.stringify(patch) });
    if (response.status === 409) return { formErrors: "Somebody else has changed this record" };
    if (response.status === 422) return { errors: await response.json() };
    if (!response.ok) throw new Error(`The save failed: ${response.status}`);
    return { saved: patch };
  }
</script>

<RecordEditorDialog
  bind:open
  busy={pending}
  heading="Edit"
  closeLabel="Close"
>
  <RecordEditor
    {draft}
    label="Edit"
    confirmLabel="Save"
    cancelLabel="Cancel"
    onconfirm={save}
    bind:pending
  />
</RecordEditorDialog>
```

- **`saved`** goes to `draft.accept`: those values are no longer changes. Anything typed while it was saving is kept and is
  still a change.
- **`errors`** and **`formErrors`** are shown and focused, as by `reject()`, and the typed values are kept for another try. Give
  `saved` too when only part was saved.
- **Nothing returned, nothing assumed.** The changes stay changes, so a handler that catches its own failure loses none.
- **A failed promise is not caught and not tried again.** The editor stops being busy, the values are kept, and the error
  reaches your own error reporting. To tell the person, catch it and return `formErrors`.
- A new `draft` is not held up by an old one's save; that save's outcome goes to the old draft.

## Changing language while the form is open

A new draft in the new language would lose what the person has typed. Give the draft you have the same fields in the new
words instead:

```js
draft.relabel(fieldsIn("cy"), { validate: rulesIn("cy") });
```

- The keys, their order and their kinds must be the same, or it throws. Labels, hints, options and messages may change.
- Errors on show change language too: the answers last confirmed are checked again with the new validators. No error appears
  or goes because of the language.
- Messages you gave to `reject` are yours: call `reject` again with the new ones.
- Pass `validate` again if the draft has record validators. The editor's own `label` and button texts are yours to change as
  usual.

## New records, item parsing and refused writes

- **A new record's defaults are not its baseline.** `createRecordDraft(fields, defaults, { baseline: {} })`
  measures changes from `{}`, so a prefilled title is validated and returned in the patch; Cancel still returns to
  the defaults. An existing record leaves `baseline` out: changes are measured from its opening values, and an
  untouched legacy value over a limit still allows unrelated edits. `reset(values, { baseline })` does the same for
  "Add and start another". Validators see `context.baseline`.
- **Items kept another way.** `maxItemCodePoints(limit, message, { parse })` splits values with your parser (for
  comma-separated tags); items already in the baseline stay exempt.
- **A refused write.** `draft.reject(errors)` shows the field errors a server sent back, keeps every typed value so a
  retry sends the current values, and returns the first field in field order to focus. A key that is not a field
  throws.
- **Part of a draft saved.** When entries save one by one, `draft.accept(values)` records the ones that saved:
  their baseline and opening value become the saved value and their errors clear. What failed stays changed, so a
  retry sends only it. For a set, pass the baseline with the saved items applied.

## Forms in practice

- **Several confirm actions.** In the `actions` snippet, `confirm(intent)` names a secondary action ("Add and start
  another"); `onconfirm` and `oninvalid` get it back as `result.intent`. Enter and the default button are the
  primary action and confirm with no intent. An intent that is not a string (a click event, when `confirm` is passed
  straight to `onclick`) counts as none.
- **A pinned footer.** The fields and `children` are in `record-editor-fields`; the actions follow it inside the form,
  so CSS can scroll the fields and keep the actions in view.
- **Required and optional.** Give a field `required: true` and the editor `requiredText`, in your words ("(required)", "(gofynnol)"):
  they follow the label and are read with it, so a person knows before Done refuses. `optionalText` does the same for every other field.
  Use one or the other, whichever marks fewer fields. A group says it for its parts, and a field this person cannot change says
  nothing. The flag only says so: pair it with `validate: required("Enter …")`, whose message is the error. The words are in
  `field-required` and `field-optional` spans, as in `Field`.
- **An error prefix.** `errorPrefix="Error:"` (or "Gwall:") puts the word before each error in its own span,
  `record-editor-error-prefix`, with a space after it. Hide it visually in CSS to keep it for screen readers only.
- **Option languages.** An option with `lang` (an English-only name in a Welsh list) puts `lang` on its
  `<option>` or checkbox label, so a screen reader reads it in the right voice.
- **Beside a control.** `adjacent` is drawn after each field's control with the same argument as `custom`; use
  `change` for a Today button. Return nothing for fields that need nothing.
- **A field that labels itself.** A `custom` or `list` field with `ownLabel: true` (a disclosure with its own
  summary) draws its own label, hint and error; the editor draws none and passes `label`, `hint`, `hintId`,
  `errorId`, `errorPrefix` and `mark` (the required or optional words). Any other kind with `ownLabel` throws.
- **Attributes read at focus.** An attribute given as a function (`attributes: { max: localToday }`) is read when the
  control renders and again when it takes focus, so a form left open over midnight offers the new today.

## Character counts

A `text` or `paragraph` field with `characterCount: { max }` (and `unit` or `trim` if needed) shows its count through
the `counter` snippet. Pass the measure to a `CharacterCounter`, with words from `characterCounterMessages(pack)`, and add
`maxLength(max, message, options)` with the same options as its validator, so the count and the error agree. The counter
only counts; it never stops typing.

```svelte
<RecordEditor
  {draft}
  label="Edit note"
  confirmLabel="Save"
  cancelLabel="Cancel"
>
  {#snippet counter({ count, max })}
    <CharacterCounter
      {count}
      {max}
      {...characterCounterMessages(pack)}
    />
  {/snippet}
</RecordEditor>
```

## A date in three parts

For a date people know by heart, such as a date of birth, draw a `date-field` as a `custom` field. Its `precision` gives a
month or a year alone, which `realDate` takes too.

```svelte
<script>
  const draft = createRecordDraft(
    [
      {
        key: "born",
        kind: "custom",
        ownLabel: true,
        label: "Date of birth",
        badInputMessage: "Enter the day, month and year",
        validate: realDate("Enter a real date"),
      },
    ],
    { born: "1970-01-31" },
  );
</script>

{#snippet custom({ id, label, hint, value, change, error })}
  <DateField
    {id}
    {label}
    description={hint}
    {error}
    dayLabel="Day"
    monthLabel="Month"
    yearLabel="Year"
    order="dmy"
    bind:value={() => value, change}
  />
{/snippet}
```

- The parts have ids of their own, so focus and the error summary's link go to the first box.
- `date-field` gives a blank value until every part is filled. With a `badInputMessage`, a date half typed is an error;
  without one, it is saved as no date.
- `cancel`, `reset` and a new draft draw every `custom` and `list` field again, so half-typed parts are cleared. Anything
  else such a field keeps to itself, an open panel for example, starts over too.

## Validators

`maxLength(limit, message, options)` counts as `measureText` does (grapheme clusters by default; `unit` and `trim` as in `textLength`), the same count a `CharacterCounter` fed by `measureText` shows, so the counter and the error agree. `RecordEditorDialog` renders only while `open`.

`required(message)`, `maxCodePoints(limit, message)` (checked only when the value changed, so an untouched legacy
value over its limit does not block an unrelated edit), `maxItemCodePoints(limit, message)` (each new tag),
`realDate(message)` (in the calendar; whole or partial), `notAfterToday(today, message)` (asks for today at each confirmation, so midnight counts) and `localToday()`. A
validator is `(value, { key, changed, opened, draft }) => message | undefined`.

A rule between fields is a record validator, given to `createRecordDraft`. It sees the whole draft and returns messages by
the key of the field that shows each:

```ts
const draft = createRecordDraft(fields, values, {
  validate: ({ start, end }) =>
    start && end && end < start ? { end: "The end must be after the start" } : undefined,
});
```

`validate` takes one or a list. They run after the fields' own validators, whatever those found, so allow for blanks; a
field's own message wins, then the first record validator's. Naming a field that is unknown, hidden, fixed or read-only
throws, since the person could not put it right.

When no one field is at fault, return a string: an error of the form as a whole. The editor shows it above the fields and
moves focus to it, and the result has it in `formErrors`, with `first` absent if no field is in error. Prefer a field when
there is one, since the person can be taken to it. After a refused write, pass the editor's `reject` the same:

```ts
const draft = createRecordDraft(fields, values, {
  validate: ({ tel, email }) =>
    tel === "" && email === "" ? "Enter a telephone number or an email" : undefined,
});

// After a refused write:
editor.reject({}, "Somebody else has changed this record");
```

It stays until the next confirm, or until the draft is cancelled, reset or accepted.

## Props

### RecordEditor

| Prop                          | Type                                     | Required                   | Default | Purpose                                                                                                                                                                                                                                                                                  |
| ----------------------------- | ---------------------------------------- | -------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `draft`                       | `RecordDraft<K>`                         | yes                        | —       | From `createRecordDraft`, made when the editor opens.                                                                                                                                                                                                                                    |
| `label`                       | `string`                                 | yes                        | —       | Accessible name of the form.                                                                                                                                                                                                                                                             |
| `confirmLabel`, `cancelLabel` | `string`                                 | without `actions`          | —       | The two buttons' text.                                                                                                                                                                                                                                                                   |
| `busy`                        | `boolean`                                | no                         | `false` | Ignore confirm and cancel; buttons aria-disabled; aria-busy.                                                                                                                                                                                                                             |
| `pending`                     | `boolean` (bindable)                     | no                         | `false` | Read it only: true while a promise `onconfirm` returned has not settled.                                                                                                                                                                                                                 |
| `onconfirm`                   | `(result) => void \| outcome \| Promise` | no                         | —       | After a valid confirmation. It may return, or promise, `{ saved?, errors?, formErrors? }`.                                                                                                                                                                                               |
| `oninvalid`                   | `(result) => void`                       | no                         | —       | After an invalid one; `result.fieldIds` has each invalid field's control id.                                                                                                                                                                                                             |
| `oncancel`                    | `() => void`                             | no                         | —       | After Cancel; the draft is back to its opening values.                                                                                                                                                                                                                                   |
| `custom`                      | `Snippet<[RecordEditorCustomField<K>]>`  | for `list`/`custom` fields | —       | Draws a consumer control; put `id` and `describedBy` on it.                                                                                                                                                                                                                              |
| `adjacent`                    | `Snippet<[RecordEditorCustomField<K>]>`  | no                         | —       | After each field's control: a Today button, a swatch.                                                                                                                                                                                                                                    |
| `errorPrefix`                 | `string`                                 | no                         | —       | Before each error, in `record-editor-error-prefix`.                                                                                                                                                                                                                                      |
| `requiredText`                | `string`                                 | no                         | —       | Put after the label of each field with `required: true`.                                                                                                                                                                                                                                 |
| `optionalText`                | `string`                                 | no                         | —       | Put after the label of every other field.                                                                                                                                                                                                                                                |
| `actions`                     | `Snippet<[RecordEditorActions]>`         | no                         | —       | Replaces the buttons (`confirm(intent?)`, `cancel`, `busy`).                                                                                                                                                                                                                             |
| `counter`                     | `Snippet<[RecordEditorCounter<K>]>`      | with `characterCount`      | —       | Draws a field's count (`count`, `max`, `remaining`, `over`) below its control, in `record-editor-counter`, named by the control's aria-describedby. Feed a `CharacterCounter`.                                                                                                           |
| `readOnly`                    | `boolean`                                | no                         | `false` | Every field's label and value as selectable text (`record-editor-value`; a set as a list, a choice by its option's label), with no controls, errors, counts or actions; `data-read-only` on the form. `custom` draws custom and list fields, told `readOnly`.                            |
| `sections`                    | `RecordEditorSection<K>[]`               | no                         | —       | Groups the fields under legends, some collapsible (`key`, `legend`, `fields`, `collapsible`, `open`); every field once, in order.                                                                                                                                                        |
| `errorSummary`                | `Snippet<[RecordEditorErrorSummary<K>]>` | no                         | —       | The consumer's summary at the top while there are errors (`errors`: key, label, message, id, in field order; `formErrors`: the messages with no field, to show first as text), in a focusable `record-editor-error-summary`. With it, an invalid confirm and `reject` focus the summary. |
| `children`, `class`, rest     |                                          | no                         |         | After the fields; onto the `<form>`.                                                                                                                                                                                                                                                     |

Instance methods: `fieldId(key)` (the id of a field's control, for a link `href="#" + id`), `focusField(key)`, `focusFirst()` (after "Add and start another": `draft.reset(…)`, then this),
`reject(errors, formErrors?)` (a refused write: `draft.reject`, then focus on the error summary, or else the first error).

### RecordEditorDialog

| Prop                                              | Type                                    | Required | Default                        | Purpose                                                     |
| ------------------------------------------------- | --------------------------------------- | -------- | ------------------------------ | ----------------------------------------------------------- |
| `open`                                            | `boolean` (bindable)                    | no       | `false`                        | `showModal()` when true; close and return focus when false. |
| `heading`                                         | `string`                                | yes      | —                              | Visible heading and accessible name.                        |
| `headingLevel`                                    | `2`–`6`                                 | no       | `2`                            |                                                             |
| `closeLabel`                                      | `string`                                | yes      | —                              | Accessible name of the close button.                        |
| `placement`                                       | `"center" \| "side"`                    | no       | `"center"`                     | `data-placement`; switching keeps the DOM, draft and focus. |
| `busy`                                            | `boolean`                               | no       | `false`                        | Escape and Close do nothing while a write is in flight.     |
| `onrequestclose`                                  | `(reason: "escape" \| "close") => void` | no       | —                              | The caller sets `open` to false to close.                   |
| `opener`                                          | `HTMLElement \| null`                   | no       | the focused element at opening | Where focus returns.                                        |
| `returnFocus`                                     | `() => HTMLElement \| null`             | no       | —                              | Where focus goes when the opener is gone.                   |
| `closeIcon`, `actions`, `children`, `class`, rest |                                         |          |                                | The icon, a footer, the body; onto the `<dialog>`.          |

## Markup

```html
<dialog
  class="record-editor-dialog"
  aria-labelledby
  aria-modal="true"
  data-placement="side"
>
  <div class="record-editor-dialog-header">
    <h2 class="record-editor-dialog-heading">…</h2>
    <button
      class="record-editor-dialog-close"
      type="button"
      aria-label
    >
      …
    </button>
  </div>
  <div class="record-editor-dialog-body">
    <form
      class="record-editor"
      aria-label
      novalidate
    >
      <div class="record-editor-fields">
        <div
          class="field record-editor-field"
          data-key
          data-kind
          data-invalid
        >
          <label
            class="field-label record-editor-label"
            for
            >…</label
          >
          <p
            class="field-description record-editor-hint"
            id
          >
            …
          </p>
          <p
            class="field-error record-editor-error"
            id
          >
            …
          </p>
          <input
            class="record-editor-input"
            aria-describedby
            aria-invalid
          />
        </div>
      </div>
      <div class="record-editor-actions">
        <button
          class="record-editor-confirm"
          type="submit"
        >
          …
        </button>
        <button
          class="record-editor-cancel"
          type="button"
        >
          …
        </button>
      </div>
    </form>
  </div>
</dialog>
```

## Dialog parts

`RecordEditorDialog`'s five hooks are the surface (`record-editor-dialog`), the heading (`record-editor-dialog-heading`),
the dismiss button (`record-editor-dialog-close`), the scrolling body (`record-editor-dialog-body`) and the footer outside the
body (`record-editor-dialog-actions`). In a dialog you own, such as the headless `Dialog`, the form is the same and the
heading, dismiss button and closing are yours. The table of parts shared with the confirmation and timeout dialogs is in
[spec/record-editor](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/record-editor/index.md#dialog-parts-p96-t21);
the [examples](./examples/README.md) show both surfaces.

## Keyboard

| Where        | Key      | Action                                                                                            |
| ------------ | -------- | ------------------------------------------------------------------------------------------------- |
| A text field | `Enter`  | Done (native form submission).                                                                    |
| The dialog   | `Escape` | Requests closing (`"escape"`), unless a nested widget handled it first.                           |
| The dialog   | `Tab`    | Stays inside: the page behind is inert.                                                           |
| The body     | `Tab`    | A body that overflows is a tab stop (a region named by the heading), so the arrow keys scroll it. |

## What it is not

- **A data layer.** No fetching, saving, retries, conflict resolution or permissions: those are the application's.
- **Autosave.** A field change updates the draft; nothing else.
- **`inline-edit-form`.** That catalog component is a thin in-place form; this owns a draft, validation and a surface.
