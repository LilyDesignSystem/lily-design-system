# Lily Record Editor

## 1. Purpose

Build a headless Svelte 5 form editor for structured records. A developer
describes the fields and supplies an initial record. A person edits a private
draft, corrects errors and applies or cancels the changes as a single action.

For example, an event organiser can change a workshop's title, start time,
end time and capacity in one form. The editor validates that the event ends
after it starts. If the organiser changes only the capacity, the application
receives just that change alongside the complete validated record.

## 2. Package and public API

Create `@lilydesignsystem/svelte-record-editor` in
`lily-design-system-svelte-record-editor/`. Ship typed Svelte components and
framework-independent TypeScript functions.

| Export                         | Responsibility                                                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `RecordEditor`                 | A complete labelled form with fields, validation, Apply and Cancel. Offer inline, dialog and drawer presentations.             |
| `RecordEditorFields`           | The same fields and errors inside a consumer's existing form. Render no form element or action bar.                            |
| `createRecordEditor`           | Create an independent editing session for either component or a custom interface. Expose reactive state and explicit commands. |
| `validateRecord`, `diffRecord` | Pure functions for validating typed values and comparing records using the field definitions.                                  |

Compose the controls from `@lilydesignsystem/svelte-headless`. Reuse the
[shared typed fields](../../shared/typed-fields.ts) for compatible parsing,
validation and formatting. Keep the editor usable in SvelteKit and standalone
Svelte applications without a router, network client or storage provider.

### Example

The consumer supplies the text and owns the accepted record. The editor
owns the draft until the consumer accepts it.

```svelte
<script>
  import { RecordEditor } from "@lilydesignsystem/svelte-record-editor";

  let workshop = $state({ title: "Printmaking", capacity: 12, online: false });

  const fields = [
    { id: "title", type: "text", label: "Title", required: true },
    { id: "capacity", type: "number", label: "Places", min: 1, step: 1 },
    { id: "online", type: "checkbox", label: "Online" },
  ];

  function apply({ values }) {
    workshop = values;
    return { accepted: true };
  }
</script>

<RecordEditor
  label="Edit workshop"
  values={workshop}
  {fields}
  labels={{
    confirmLabel: "Apply",
    cancelLabel: "Cancel",
    loadingLabel: "Applying changes",
    error: (issue) => (issue.code === "required" ? "Enter a value." : "Check this value."),
  }}
  onconfirm={apply}
/>
```

Changing the capacity to 16 produces `changes: { capacity: 16 }` and
`changedKeys: ["capacity"]`. Cancelling leaves the capacity at 12 and
never calls `apply`.

## 3. Form definition

Accept an ordered list of fields and sections. Use a stable field ID for
identity, independent of the visible label, locale and position. A field
owns the record key matching its ID by default. A custom field can instead
declare an ordered `keys` array. A section has its own ID, label,
ordered list of field IDs and optional `collapsible` flag. Check the
definition when creating a session. Report duplicate IDs, duplicate ownership
of a record key and unknown section members as configuration errors.

| Field type                                | Value and control                                                                                               |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `text`, `textarea`, `email`, `url`, `tel` | String. Use the corresponding native text control. Preserve line breaks in a textarea.                          |
| `number`                                  | Finite number or `null`. Support minimum, maximum and step. Keep incomplete input available for correction.     |
| `date`, `time`                            | Calendar date or local time string, or `null`. Preserve the entered date and time without time-zone conversion. |
| `checkbox`                                | Boolean. An unchecked control supplies `false`.                                                                 |
| `select`, `radio`                         | One stable option ID or `null`. Each option has a localised label and an optional disabled state.               |
| `checkbox-group`                          | A list of unique option IDs. Compare membership independently of display order.                                 |
| `custom`                                  | A typed Svelte snippet that edits one or more declared record keys.                                             |

Each field accepts a visible `label`, optional `description`, `required`,
`readOnly`, `disabled`, `visibleWhen(values)` and `validate(value, values)`.
Allow a field to provide `parse`, `format` and `equals` functions. Keep the
stored value separate from its display text. Treat an ID as a literal key.

- **Sections** group related controls under a legend or heading. A collapsible
  section preserves its fields, errors and draft values while closed.
- **Conditional fields** retain their draft while hidden. Exclude hidden,
  disabled and read-only fields from validation and changes. Use their
  opening values in the submitted record. Restore their draft when editable
  again. Validate fields in collapsed sections normally.
- **Custom controls** receive stable IDs, the declared values, help and error
  associations, a typed update callback and a way to register a focus target.
  A time-range control can update `start` and `end` together. Report the
  individual keys that changed and associate a range error with the control.
- **Read-only mode** renders labelled values using the field formatters.
  Keep values selectable and omit editing actions. A modal read-only view
  requires a consumer-provided close label.

## 4. Editing session

`RecordEditor` creates a session from `values` and `fields`, or accepts an existing
`session` instead. `RecordEditorFields` requires a session. Two components sharing
one session observe the same draft, errors and busy state. Each rendered
instance generates unique DOM IDs.

| Command                                            | Behaviour                                                                                                   |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `createRecordEditor({ values, fields, validate })` | Capture an immutable opening record and create an independent draft. The record validator is optional.      |
| `setValue(key, value)`                             | Update one editable value. Recalculate affected visibility and dirty state.                                 |
| `setValues(patch)`                                 | Apply a group of edits in one update. Evaluate dependent rules against the resulting draft once.            |
| `validate()`                                       | Return the typed candidate and issues without calling the consumer's confirmation handler.                  |
| `confirm(handler)`                                 | Validate, focus the first error if necessary, otherwise offer the validated change set to the handler once. |
| `reset()`                                          | Restore opening values and clear touched state and errors. Keep the editor open.                            |
| `cancel()`                                         | Reset the draft and emit one cancellation. Close a modal presentation.                                      |
| `replace(values)`                                  | Explicitly begin a new session with these values, discarding the previous draft and errors.                 |

Expose read-only snapshots of `initial`, `draft`, `dirty`, `changedKeys`,
`touched`, `issues` and `busy`. A temporarily invalid edit is still dirty.
Reverting all fields to their opening values clears the dirty state. Compare
typed values using each field's equality rule. Distinguish a deliberate clear
from an omitted key. Preserve `0`, `false`, `""`, `null` and empty lists.

Never mutate values supplied by the consumer, including arrays and nested
plain objects. An incoming record refresh replaces a pristine draft. While
dirty or busy, preserve the current draft and opening record and notify the
consumer through `onexternalchange` once per distinct replacement.
Ignore a consumer echo of the accepted values. Let the
consumer decide when to call `replace`. Updating labels, options or the
presentation alone must preserve the draft, focus and selection.

## 5. Validation and confirmation

Run parsing and field constraints first, then field validators, then the
record validator on the complete typed candidate. The record validator can
associate an issue with a specific field or the whole form. Keep issue codes
and parameters independent of translated messages. A required value check
must allow zero and false. Offer a separate constraint for a checkbox that
must be checked.

Use `diffRecord(fields, initial, values)` to return `changes` and `changedKeys`.
Use `validateRecord(fields, values, validate?)` to return an ordered list of
issues. A field validator returns one issue or `undefined`. A record validator
returns a list of issues, empty on success.

Validate a touched field on blur. After an unsuccessful confirmation,
revalidate affected errors as the person edits. On confirmation, validate
every eligible field, reveal the first invalid control in form order and
focus it. For a form-level issue with no field, focus the error summary.
Keep all entered text available for correction.

```ts
type ChangeSet<T extends object> = {
  initial: Readonly<T>;
  values: T;
  changes: Partial<T>;
  changedKeys: readonly (keyof T)[];
};

type Issue = {
  fieldId?: string;
  code: string;
  params?: Record<string, string | number>;
};

type Confirmation<T extends object> =
  { accepted: true; values?: T } | { accepted: false; issues: readonly Issue[] };

type Confirm<T extends object> = (
  result: ChangeSet<T>,
) => Confirmation<T> | Promise<Confirmation<T>>;
```

- `onchange` reports a user edit once with the affected keys and draft.
  Initialisation, formatting, reset and translation changes emit no edit.
- `onconfirm` receives independent snapshots. Order `changedKeys` by field
  definition. Permit an unchanged valid record to be confirmed with an empty
  patch, including a new record populated with defaults.
- While confirmation is pending, expose `aria-busy`, announce the supplied
  loading label and prevent further edits, duplicate submissions, reset,
  replacement and dismissal. Preserve the focused control.
- On acceptance, use the returned values when supplied, otherwise the
  submitted values, as the next baseline. Clear errors and dirty state.
  Leave an inline editor open and close a modal editor.
- On refusal, retain the draft, present the supplied issues and allow
  correction. On a thrown error, clear busy state, retain the draft and
  propagate the error to the consumer. Never retry automatically.
- `oncancel` receives the dismissal reason, either `cancel`, `close` or
  `escape`. A disposed session ignores late results.

## 6. Presentation and keyboard interaction

Accept `placement="inline" | "dialog" | "drawer"`, defaulting to inline.
Provide bindable `open` for modal presentations. Use a native form with
one submit path. Keep the action area replaceable through a Svelte snippet
receiving session state and commands. An embedded `RecordEditorFields` must work
inside an existing form without nesting another form.

- Give the form a visible heading or accessible name from `label`. Associate
  each label, description and error with its control. Use a fieldset and
  legend for related choices. Set `aria-invalid` on invalid controls.
- Inline rendering leaves focus alone. Open a dialog or drawer with
  `showModal()`, remember the invoking element and focus the first enabled
  editable control, falling back to the heading. Restore focus to the
  invoker on close or a consumer-supplied fallback if it has disappeared.
- Keep Tab and Shift+Tab in document order. Preserve native input shortcuts,
  multiline Enter and input method composition. Escape closes an active
  child popup first. An unhandled Escape cancels a modal edit. Clicking
  outside the modal leaves the draft open.
- Announce validation and confirmation outcomes once. Keep focus visible
  when content scrolls, including with a keyboard open on a small screen.
  Release listeners, observers and pending work on close or destruction.

## 7. Styling and localisation

Provide `record-editor` and `record-editor-fields` root classes, retain consumer classes
and forward remaining HTML attributes to the root. Expose stable hooks for
the heading, sections, fields, descriptions, errors, summary and actions.
Expose `data-placement`, `data-dirty`, `data-invalid`, `data-readonly` and
`data-busy` for styling. Ship no CSS, fonts, icons or theme dependency.

Require consumer-provided labels for all rendered actions, messages and
announcements. The `labels.error(issue)` formatter supplies validation text.
Inherit language and text direction. Accept a locale for display formatting.
Changing locale must reformat displayed values and errors without changing
the underlying record. Use logical placement for drawers in both directions.

Support server rendering and hydration with stable IDs. Defer browser APIs
until mount. Keep each instance independent, including when several editors
appear on one page.

## 8. Deliverables and acceptance tests

Ship the package, generated TypeScript declarations, API documentation and
a SvelteKit example page. Demonstrate an inline record, a modal edit, a
drawer, a custom time range and an embedded form. Include a consumer that
refuses an edit asynchronously and accepts the corrected submission.

Provide an automated test for every numbered case. Use pure unit tests
for values and validation, component tests for the form and browser tests
for keyboard, focus, reflow and hydration.

1. Editing a nested value leaves the supplied record unchanged. Cancel
   restores all opening values without invoking confirmation.
2. Changing a field and reverting it clears the dirty state. Clearing a
   populated field emits its empty value. Zero and false survive submission.
3. A custom range reports only the changed member keys. An end before the
   start produces a single associated error.
4. Hiding an edited field omits its changes. Showing it again restores the
   draft. A collapsed section expands to reveal its first invalid field.
5. An incoming record refresh preserves unsent typing. Explicit replacement
   starts clean. Two editor instances never share state accidentally.
6. Repeated clicks and Enter during an asynchronous confirmation invoke the
   handler once. A refusal retains edits. Acceptance resets the baseline.
7. A modal traps focus, respects a nested popup's Escape handling and
   returns focus to the opener. Inline editing takes no focus on mount.
8. An embedded form contains one form element. Native submission validates
   once. Enter inside a textarea inserts a line break.
9. Labels and errors change language without losing the draft. A right-to-left
   example reflows at 320 CSS pixels and 400% zoom with no clipped actions.
10. Server-rendered markup hydrates without ID collisions. Closing and
    reopening repeatedly leaves no stale subscriptions or duplicate events.
