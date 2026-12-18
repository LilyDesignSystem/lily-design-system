# RecordEditor (Vue helper)

A headless Vue 3 editor for one record, such as a roadmap or an item: its fields in a form, a **local draft** that
returns only what the person changed, and a **modal dialog** to open it in, centred or as a side panel. It never
reads or writes a data source. Done stages a patch; saving it is the caller's separate, confirmed action.

The single source of truth is [spec/index.md](./spec/index.md); this file is the human-readable guide. The
design comes from the Roadmaps staff editor specification
(a draft of 2026-12-14),
which takes its ideas, not its code, from SVAR Editor.

## Install

```sh
npm install @lilydesignsystem/vue-record-editor
```

## Quick start

```vue
<script setup lang="ts">
import { ref, shallowRef } from "vue";
import {
  RecordEditor,
  RecordEditorDialog,
  createRecordDraft,
  required,
  maxCodePoints,
  type RecordDraft,
  type RecordField,
} from "@lilydesignsystem/vue-record-editor";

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

const props = defineProps<{
  roadmap: Record<Key, string>;
  stage: (patch: object, base: object) => void;
}>();
const open = ref(false);
const draft = shallowRef<RecordDraft<Key>>();

function edit() {
  // A fresh draft on an explicit open only; a refresh of `roadmap` never replaces it.
  draft.value = createRecordDraft(fields, props.roadmap);
  open.value = true;
}
</script>

<template>
  <button
    type="button"
    @click="edit"
  >
    Edit product details
  </button>
  <RecordEditorDialog
    v-model:open="open"
    heading="Product details"
    close-label="Close"
    placement="side"
    @request-close="open = false"
  >
    <RecordEditor
      v-if="draft"
      :draft="draft"
      label="Product details"
      confirm-label="Done"
      cancel-label="Cancel"
      @confirm="
        ({ patch, base }) => {
          if (Object.keys(patch).length) props.stage(patch, base);
          open = false;
        }
      "
      @cancel="open = false"
    />
  </RecordEditorDialog>
</template>
```

Every word is the consumer's: labels, hints, messages, button text. The package ships no English.

## Three pieces

| Export                              | What it does                                                                                                                            |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `createRecordDraft(fields, values)` | The draft controller, with no framework and no DOM: `opened`, `draft`, `change`, `confirm`, `cancel`, `reset`, `subscribe`, `snapshot`. |
| `RecordEditor`                      | The form body: one labelled control per field, hints and errors linked, focus on the first invalid field, Done and Cancel.              |
| `RecordEditorFields`                | The fields and their errors alone, for a form you already have.                                                                         |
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
| `list`                | the `custom` slot (tags)                                                  | order counts                   |
| `group`               | a `<fieldset>` around the fields that are `partOf` it                     | — (no value)                   |
| `custom`              | the `custom` slot (an outline)                                            | exact, or the field's `equals` |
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

`readOnly` on `RecordEditor` shows every field that way, with no errors, counts or actions, and needs no `confirm-label` or
`cancel-label`.

## Sections

`sections` groups the fields under legends. It changes only what is drawn: the draft, its patch and its validation are the
same with and without it.

```vue
<script setup>
const sections = [
  { key: "person", legend: "About the person", fields: ["name", "born"] },
  { key: "medicines", legend: "Medicines", fields: ["takes", "medicine"], collapsible: true },
];
</script>

<template>
  <RecordEditor
    :draft="draft"
    label="Edit visit"
    confirm-label="Done"
    cancel-label="Cancel"
    :sections="sections"
  />
</template>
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

```vue
<script setup>
const fields = useTemplateRef("fields");
function submit() {
  const result = fields.value.confirm(); // shows the errors and focuses the first
  if (result.kind === "done") save(result.patch);
}
</script>

<template>
  <form
    novalidate
    @submit.prevent="submit"
  >
    <RecordEditorFields
      ref="fields"
      :draft="draft"
    />
    <button type="submit">Save</button>
  </form>
</template>
```

| Prop                                                                  | Type             | Purpose                                                                               |
| --------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `draft`                                                               | `RecordDraft<K>` | Required.                                                                             |
| `fields`                                                              | `readonly K[]`   | Only these fields, in the draft's order: one column or step of a form. Default: all.  |
| `idPrefix`                                                            | `string`         | The start of every control's id, `{idPrefix}-{key}`. Default: unique to the instance. |
| `errorPrefix`, `requiredText`, `optionalText`, `readOnly`, `sections` |                  | As on `RecordEditor`.                                                                 |
| `class` and other attributes                                          |                  | Onto the root `<div class="record-editor-fields">`.                                   |

Slots: `custom`, `adjacent`, `counter` and the default one, as on `RecordEditor`.

Exposed through a template ref: `confirm()`, `reject(errors, formErrors?)`, `badInput()`, `focusField(key)`, `focusFirst()`, `fieldId(key)`, `openErrors()`.

- Put `novalidate` on your form, so the browser's own messages do not appear beside the editor's.
- The handle works once the fields are on the page.
- The controls have no `name`: a native submission does not carry them. Send the patch.
- Several may share one draft, each with its own `fields`: they show the same values and errors. Confirm the draft once:
  `draft.confirm({ badInput: [...a.badInput(), ...b.badInput()] })`, then `focusField(result.first)` on each; the one that
  draws the field takes focus.
- An error of the form as a whole has no field here: show the result's `formErrors` in your own form, and focus it.
- A field that none of them draws is still validated, so its error would be seen by nobody: draw them all.

## In a dialog of your own

`RecordEditorDialog` is a convenience. `RecordEditor` works as well in the dialog your app already has, such as the `Dialog` of
`@lilydesignsystem/vue-headless`:

```vue
<script setup>
const open = ref(false);
const pending = ref(false);
const draft = shallowRef();

function edit() {
  draft.value = createRecordDraft(fields, record); // a fresh draft on each opening
  open.value = true;
}

async function save({ patch }) {
  const formErrors = await send(patch); // your words, if it could not be saved
  if (formErrors) return { formErrors };
  open.value = false;
}
</script>

<template>
  <Dialog
    v-model:open="open"
    :dismissible="!pending"
    aria-labelledby="edit-heading"
  >
    <h2 id="edit-heading">Edit contact details</h2>
    <RecordEditor
      :draft="draft"
      label="Contact details"
      confirm-label="Save"
      cancel-label="Cancel"
      :confirm-with="save"
      v-model:pending="pending"
      @cancel="open = false"
    />
  </Dialog>
</template>
```

- **Closing is the dialog's job.** The editor handles no Escape. Close on `cancel`, and hold the dialog open while the save is
  pending, or an Escape hides a save that may still fail.
- **Focus.** The dialog must move focus to the first field on opening and give it back to the opener on closing. Lily's does.
- **Warnings go inside the dialog, or in a modal of their own.** A modal is drawn above the whole page, and the page behind it
  cannot be used. A message your app puts at the end of `<body>`, as many toast and portal libraries do, is under the dialog
  whatever its `z-index`. For a failed save, return `formErrors`: the editor shows them in the form and moves focus there.

## What Done returns

`{ kind: "done", patch, base }`: `patch` has only the fields that changed, `""` for a deliberate clear of a populated
field; `base` has their opening values, for conflict review. An unchanged edit has an empty patch: stage nothing.
An invalid confirmation returns `{ kind: "invalid", first, errors }` and focus is already on `first`.

## A save that takes time

Give the editor a `confirmWith` function: it is called after the `confirm` event, and may return a promise. Until it settles the editor is busy: pressing Save again, Enter or Cancel does
nothing, and focus stays where it is. Resolve it with what became of the save.

```js
async function save({ patch }) {
  const response = await fetch("/api/record", { method: "PATCH", body: JSON.stringify(patch) });
  if (response.status === 409) return { formErrors: "Somebody else has changed this record" };
  if (response.status === 422) return { errors: await response.json() };
  if (!response.ok) throw new Error(`The save failed: ${response.status}`);
  return { saved: patch };
}
```

```html
<RecordEditor
  :draft="draft"
  label="Edit"
  confirm-label="Save"
  cancel-label="Cancel"
  :confirm-with="save"
  v-model:pending="pending"
/>
```

- **`saved`** goes to `draft.accept`: those values are no longer changes. What was typed meanwhile is kept, as a change.
- **`errors`** and **`formErrors`** are shown and focused, as by `reject()`, and the typed values are kept.
- **Nothing returned, nothing assumed.** The changes stay changes, so a handler that catches its own failure loses none.
- **A failed promise is not caught and not tried again.** It reaches your own error reporting; to tell the person, catch it and
  return `formErrors`.
- A new draft is not held up by an old one's save; that save's outcome goes to the old draft.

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

- **Several confirm actions.** In the `actions` slot, `confirm(intent)` names a secondary action ("Add and start
  another"); the `confirm` and `invalid` events and `confirmWith` get it back as `result.intent`. Enter and the default button are the
  primary action and confirm with no intent. An intent that is not a string (a click event, when `confirm` is passed
  straight to `@click`) counts as none.
- **A pinned footer.** The fields and the default slot are in `record-editor-fields`; the actions follow it inside the form,
  so CSS can scroll the fields and keep the actions in view.
- **Required and optional.** Give a field `required: true` and the editor `requiredText`, in your words ("(required)", "(gofynnol)"):
  they follow the label and are read with it, so a person knows before Done refuses. `optionalText` does the same for every other field.
  Use one or the other, whichever marks fewer fields. A group says it for its parts, and a field this person cannot change says
  nothing. The flag only says so: pair it with `validate: required("Enter …")`, whose message is the error. The words are in
  `field-required` and `field-optional` spans, as in `Field`.
- **An error prefix.** `error-prefix="Error:"` (or "Gwall:") puts the word before each error in its own span,
  `record-editor-error-prefix`, with a space after it. Hide it visually in CSS to keep it for screen readers only.
- **Option languages.** An option with `lang` (an English-only name in a Welsh list) puts `lang` on its
  `<option>` or checkbox label, so a screen reader reads it in the right voice.
- **Beside a control.** The `adjacent` slot is drawn after each field's control with the same props as `custom`; use
  `change` for a Today button. Draw nothing for fields that need nothing.
- **A field that labels itself.** A `custom` or `list` field with `ownLabel: true` (a disclosure with its own
  summary) draws its own label, hint and error; the editor draws none and passes `label`, `hint`, `hintId`,
  `errorId`, `errorPrefix` and `mark` (the required or optional words). Any other kind with `ownLabel` throws.
- **Attributes read at focus.** An attribute given as a function (`attributes: { max: localToday }`) is read when the
  control renders and again when it takes focus, so a form left open over midnight offers the new today.

## Error summary and character counts

The `error-summary` slot draws your own summary at the top of the form while there are errors. It gets `errors`, in field order, each
with its `key`, `label`, `message` and the `id` of its control for a link, and `formErrors`, which have no field. An invalid
confirmation and `reject()` then focus the summary, not the first field.

```vue
<RecordEditor v-bind="editor">
  <template #error-summary="{ errors, formErrors }">
    <ErrorSummary :title="t('problem')">
      <ul>
        <li v-for="message in formErrors" :key="message">{{ message }}</li>
        <li v-for="{ key, id, message } in errors" :key="key">
          <a :href="`#${id}`">{{ message }}</a>
        </li>
      </ul>
    </ErrorSummary>
  </template>
  <template #counter="{ count, max }">
    <p>{{ t("count", { count, max }) }}</p>
  </template>
</RecordEditor>
```

A field with `characterCount: { max }` shows its count through the `counter` slot, which is required then and describes the control.
It only counts: pair it with `maxLength(max, message)` for the error.

## A date in three parts

For a date people know by heart, such as a date of birth, draw a `date-field` as a `custom` field. Its `precision` gives a
month or a year alone, which `realDate` takes too.

Give the field `kind: "custom"`, `ownLabel: true`, a `badInputMessage` and `validate: realDate("Enter a real date")`, and draw
a `date-field` with the field's `id`, `label`, `hint` and `error`, passing its new value to `change`.

- The parts have ids of their own, so focus goes to the first box.
- `date-field` gives a blank value until every part is filled. With a `badInputMessage`, a date half typed is an error;
  without one, it is saved as no date.
- `cancel`, `reset` and a new draft draw every `custom` and `list` field again, so half-typed parts are cleared. Anything
  else such a field keeps to itself, an open panel for example, starts over too.

## Validators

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

| Prop                          | Type                             | Required                                 | Default | Purpose                                                      |
| ----------------------------- | -------------------------------- | ---------------------------------------- | ------- | ------------------------------------------------------------ |
| `draft`                       | `RecordDraft<K>`                 | yes                                      | —       | From `createRecordDraft`, made when the editor opens.        |
| `label`                       | `string`                         | yes                                      | —       | Accessible name of the form.                                 |
| `confirmLabel`, `cancelLabel` | `string`                         | without the `actions` slot or `readOnly` | —       | The two buttons' text.                                       |
| `busy`                        | `boolean`                        | no                                       | `false` | Ignore confirm and cancel; buttons aria-disabled; aria-busy. |
| `confirmWith`                 | `(result) => outcome \| Promise` | no                                       | —       | Says what became of a confirmation.                          |
| `v-model:pending`             | `boolean`                        | no                                       | `false` | Read it only: true while that promise has not settled.       |
| `errorPrefix`                 | `string`                         | no                                       | —       | Put before each error, in its own span.                      |
| `requiredText`                | `string`                         | no                                       | —       | Put after the label of each field with `required: true`.     |
| `optionalText`                | `string`                         | no                                       | —       | Put after the label of every other field.                    |
| `readOnly`                    | `boolean`                        | no                                       | `false` | Every value as text, with no actions.                        |
| `sections`                    | `RecordEditorSection<K>[]`       | no                                       | —       | Groups the fields under legends.                             |

Events: `confirm` (`{ kind: "done", patch, base, intent? }`), `invalid` (`{ kind: "invalid", first, errors, fieldIds, intent? }`),
`cancel`.

Slots: `custom` (scoped, `RecordEditorCustomField<K>`; required for `list` and `custom` fields; put `id` and `describedBy`
on the control), `adjacent` (the same; after each control), `counter` (scoped, `RecordEditorCounter<K>`; required with
`characterCount`), `error-summary` (scoped, `{ errors, formErrors }`), `actions` (scoped, `{ confirm, cancel, busy }`; replaces the buttons), default (after the fields).
Attributes fall through onto the `<form>`.

Exposed through a template ref: `focusField(key)`, `focusFirst()` (after "Add and start another": `draft.reset(…)`, then this) and `reject(errors, formErrors?)` (a refused write: `draft.reject`, then focus on the errors), and `fieldId(key)`.

### RecordEditorDialog

Event: `request-close` (`"escape"` or `"close"`); the caller sets `open` to false to close. Slots: default (the body),
`actions` (a footer), `close-icon`. Attributes fall through onto the `<dialog>`.

| Prop           | Type                        | Required | Default                        | Purpose                                                     |
| -------------- | --------------------------- | -------- | ------------------------------ | ----------------------------------------------------------- |
| `open`         | `boolean` (`v-model:open`)  | no       | `false`                        | `showModal()` when true; close and return focus when false. |
| `heading`      | `string`                    | yes      | —                              | Visible heading and accessible name.                        |
| `headingLevel` | `2`–`6`                     | no       | `2`                            |                                                             |
| `closeLabel`   | `string`                    | yes      | —                              | Accessible name of the close button.                        |
| `placement`    | `"center" \| "side"`        | no       | `"center"`                     | `data-placement`; switching keeps the DOM, draft and focus. |
| `busy`         | `boolean`                   | no       | `false`                        | Escape and Close do nothing while a write is in flight.     |
| `opener`       | `HTMLElement \| null`       | no       | the focused element at opening | Where focus returns.                                        |
| `returnFocus`  | `() => HTMLElement \| null` | no       | —                              | Where focus goes when the opener is gone.                   |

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

## Keyboard

| Where        | Key      | Action                                                                                            |
| ------------ | -------- | ------------------------------------------------------------------------------------------------- |
| A text field | `Enter`  | Done (native form submission).                                                                    |
| The dialog   | `Escape` | Requests closing (`"escape"`), unless a nested widget handled it first.                           |
| The dialog   | `Tab`    | Stays inside: the page behind is inert.                                                           |
| The body     | `Tab`    | A body that overflows is a tab stop (a region named by the heading), so the arrow keys scroll it. |

## Vue notes

- The form follows the draft's snapshot with a `shallowRef`, so `draft.change()` from anywhere shows in the controls.
  Keep the draft in a `shallowRef`, made on an explicit open.
- Focus moves to the first invalid field after `nextTick`, so its error is already in its description when focus reads it.
- `createRecordDraft` and the validators are the same module as the Svelte and React packages' (`shared/record-draft.ts`).

## What it is not

- **A data layer.** No fetching, saving, retries, conflict resolution or permissions: those are the application's.
- **Autosave.** A field change updates the draft; nothing else.
- **`inline-edit-form`.** That catalog component is a thin in-place form; this owns a draft, validation and a surface.
