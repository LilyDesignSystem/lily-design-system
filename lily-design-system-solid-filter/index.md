# Filter (Solid helper)

A headless filter builder for Solid: the user composes **conditions** (a field, an operator, a value) into **groups** joined by _and_ / _or_, and the result comes out as **JSON, SQL, MongoDB, OData** or an in-memory **predicate**. It ships semantic HTML, ARIA and focus management, **no CSS**, and **no English**: every string is a prop.

Source: [lily-design-system](https://github.com/LilyDesignSystem/lily-design-system), package `@lilydesignsystem/solid-filter`. Contract: [spec/index.md](spec/index.md).

## Install

```bash
pnpm add @lilydesignsystem/solid-filter
```

`solid-js` and `@solidjs/web` 2.0 are peer dependencies. A Solid app resolves the package's `solid` export condition and compiles the source itself; other bundlers get `dist/index.js`.

## Quick start

```tsx
import { createMemo, createSignal } from "solid-js";
import {
  Filter,
  EMPTY_FILTER,
  toSql,
  toPredicate,
  type FilterField,
  type FilterLabels,
} from "@lilydesignsystem/solid-filter";

const fields: FilterField[] = [
  { id: "name", label: "Name" },
  { id: "age", label: "Age", type: "number" },
  { id: "joined", label: "Joined", type: "date", column: "joined_on" },
  {
    id: "team",
    label: "Team",
    type: "select",
    options: [
      { id: "red", label: "Red" },
      { id: "blue", label: "Blue" },
    ],
  },
  { id: "active", label: "Active", type: "boolean" },
];

export function People(props: { labels: FilterLabels }) {
  const [filter, setFilter] = createSignal(EMPTY_FILTER());
  const where = createMemo(() => toSql(filter(), fields, { dialect: "postgres" })); // { sql, params }
  const passes = createMemo(() => toPredicate(filter(), fields)); // (row) => boolean
  return (
    <Filter
      label="Filter people"
      fields={fields}
      value={filter()}
      onChange={setFilter}
      labels={props.labels}
      format="sql"
      dialect="postgres"
    />
  );
}
```

`labels` is required and has no default (see [Labels](#labels)).

## Fields and operators

| Type             | Value            | Operators                                                                                                                                                    |
| ---------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `text` (default) | text             | contains, does not contain, equals, not equals, starts with, ends with, is empty, is not empty                                                               |
| `number`         | number           | equals, not equals, **greater than**, **at least** (lower limit), **less than**, **at most** (upper limit), **between**, not between, is empty, is not empty |
| `date`           | ISO `YYYY-MM-DD` | the same as `number` — a date range is `between`                                                                                                             |
| `select`         | an option id     | equals, not equals, **is one of**, **is none of**, is empty, is not empty                                                                                    |
| `boolean`        | —                | is true, is false, is empty, is not empty                                                                                                                    |

In `toPredicate`, a row's date may be ISO text or a `Date`. A `Date` in a `date` or `partial-date` field is read as its UTC day, as the data grid reads one, and an invalid `Date` as no value. A `Date` made from local time can therefore be the day before or after the one you meant: hold a plain date as ISO text.

A field's `operators` can restrict the list (`operators: ["gte", "lte"]` for a limit-only field), `column` names it in SQL / MongoDB / OData, and `options` supplies a `select`'s choices. With rows in the page, the data grid package's `columnFacets(rows, column, locale)` lists them, with counts: pass its `values` as the `options`.

## Output

All pure functions over the filter value — use them with or without the component:

| Function                                        | Result                                                                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `toJson(filter, fields)`                        | plain, id-free `{ combinator, not?, rules: [...] }`, or `null` when empty; `fromJson` reads it back (reporting what it cannot) |
| `toSql(filter, fields, { dialect, inline })`    | `{ sql, params }` — the `WHERE` condition without the word; values are **parameters** (`?`, `$1`, `@p1` by dialect)            |
| `toMongo(filter, fields)`                       | a MongoDB query document                                                                                                       |
| `toOData(filter, fields)`                       | an OData `$filter` expression                                                                                                  |
| `toPredicate(filter, fields)`                   | `(row) => boolean` over rows keyed by field id; an empty filter passes every row                                               |
| `formatFilter(filter, fields, format, dialect)` | any of them as display text (SQL with values inline)                                                                           |

An **incomplete** condition (no value yet, a bad date, a range the wrong way round) is a normal state while the user types: it is shown, flagged by nothing, and **left out of every output** until it is finished. Dialects: `ansi`, `postgres`, `mysql`, `sqlite`, `mssql`.

### SQL safety

Values are always parameters. Column names come only from the declared `fields`, and must be plain identifiers (letters, digits, `_`, dots) or `toSql` throws `FilterError`. `LIKE` text has `%`, `_` and `\` escaped. `inline: true` writes the values into the text with quotes doubled — **for showing and logging only, never for running against a database**.

## Labels

```ts
const labels: FilterLabels = {
  rule: (n) => `Condition ${n}`,
  group: (depth) => `Group, level ${depth}`,
  field: "Field",
  operator: "Operator",
  operatorName: (op) => names[op],
  value: "Value",
  valueFrom: "From",
  valueTo: "To",
  combinator: "Match",
  and: "all",
  or: "any",
  not: "Not",
  addRule: "Add condition",
  addGroup: "Add group",
  removeRule: (n) => `Remove condition ${n}`,
  removeGroup: (depth) => `Remove group, level ${depth}`,
  // optional: choose, empty, output (names the text output), ruleAdded / ruleRemoved / groupAdded / groupRemoved (announcements), summary ("Conditions: {count}"), clearAll and allRemoved (the remove-all button and its announcement), undoClearAll and allRestored (the one-level undo that replaces it, and its announcement)
};
```

## Behaviour

- Markup: a labelled `group` per level; each condition a `group` named by `labels.rule(n)` holding named `<select>`s and an input of the type's kind (`text`, `number`, `date`, a `<select>`, or a checkbox list for _is one of_); add and remove are real buttons.
- Focus: adding a condition focuses its field select; removing one returns focus to the group's _Add condition_.
- Announcements through a polite status region, only when the label is given.
- `readonly` shows the filter without controls to change it; `maxDepth` (default 3) bounds nesting.
- The value is immutable data: every change is a new object, and what did not change is shared, so `value` works with `createSignal`, a store or a URL.

## Styling hooks

`filter`, `filter-group`, `filter-group-header`, `filter-combinator`, `filter-not`, `filter-rules`, `filter-item`, `filter-rule`, `filter-field`, `filter-operator`, `filter-value`, `filter-value-to`, `filter-choices`, `filter-choice`, `filter-add-rule-button`, `filter-add-group-button`, `filter-remove-rule-button`, `filter-remove-group-button`, `filter-empty`, `filter-output`, `filter-output-text`, `filter-status`; `data-depth`, `data-readonly`, `data-format`.

## Non-goals

Saved filters and persistence, a server round trip, free-text query parsing, locale-aware number and date entry (the consumer's input), and drawing — all the consumer's.

## Form reset

Inside a `<form>`, a reset puts the filter back to the one it started with, one tick after the browser has reset
the fields, and redraws every field from it; a cancelled reset (`preventDefault()` on the `reset` event) changes nothing
(added 2026-10-30, tasks.md P10-T9).
