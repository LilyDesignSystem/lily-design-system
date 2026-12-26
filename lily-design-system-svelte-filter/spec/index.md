# Filter — specification

`@lilydesignsystem/svelte-filter` 0.1.0 (2026-10-17). A headless filter builder and the serializers that make its result usable.

## 1. Goal

Let a user build a filter from typed conditions — a text field, a number range, a date range, an upper or lower limit, a choice — grouped with _and_ / _or_ / _not_, and hand the result to whatever applies it: a SQL `WHERE`, a MongoDB query, an OData `$filter`, JSON for an API, or a predicate for rows already in memory (the data grid's `rowFilter`, the kanban board's `filter`, the Gantt chart's and calendar's `filter`).

## 2. Scope

In: the model (§3), the editing functions (§4), validation (§5), the five outputs (§6–§9), the component (§10).
Out: persistence, parsing a typed query string, locale-aware entry, network. Styling, fonts and icons: none shipped.

## 3. The model

A filter is a `FilterGroup { type: "group", id, combinator: "and" | "or", not?, children }`; a child is a `FilterGroup` or a `FilterRule { type: "rule", id, field, operator, value?, value2? }`. Fields are `FilterField { id, label, type?, options?, column?, operators? }`; `type` is `text` (default), `number`, `date`, `select` or `boolean`.

Operators (stable ids, English-free): `contains`, `not-contains`, `equals`, `not-equals`, `starts-with`, `ends-with`, `gt`, `gte`, `lt`, `lte`, `between`, `not-between`, `in`, `not-in`, `is-empty`, `is-not-empty`, `is-true`, `is-false`. `gte` and `lte` are the lower and upper limits. `valueArity(op)` is 0, 1, 2 (a range) or `"many"` (a list). Dates are ISO `YYYY-MM-DD` strings; numbers are numbers; no locale is assumed.

## 4. Editing

Pure and immutable: `createRule(fields, fieldId?)`, `createGroup(combinator, children)`, `addNode(root, parentId, node)`, `updateNode(root, id, change)`, `removeNode(root, id)`, `changeField` (resets values; keeps an operator the new field also offers), `changeOperator` (drops values the new arity does not need; keeps a list only for `in` / `not-in`), `rulesOf`. Nodes that did not change are shared, not copied.

## 5. Validation

`ruleIssue(rule, fields)` is `undefined` or one of `unknown-field`, `unknown-operator`, `missing-value`, `invalid-value`, `range-order`, `unknown-option`. Number values must be finite numbers, dates real ISO dates (`2026-02-31` is not one), a select's value an option id, a range ordered low to high. `normalise(group, fields)` drops rules with an issue, then groups left empty, and returns `null` when nothing is left. **Every output is made from the normalised tree**: an unfinished condition is a normal state while typing and never reaches an output.

## 6. JSON

`toJson` → `{ combinator, not?: true, rules: [...] }` where a rule is `{ field, operator, value?, value2? }` (values only where the operator takes them); `null` when empty. No ids. `fromJson(json, fields)` returns `{ group, errors }` with fresh ids, reporting each node it cannot read (`$.rules[1]: invalid-value`) rather than guessing; the round trip of `toJson` output is exact.

## 7. SQL

`toSql(group, fields, { dialect = "ansi", inline = false })` → `{ sql, params }`: the condition without `WHERE`; `{ sql: "", params: [] }` when empty.

- **Values are parameters**: `?` (ansi, mysql, sqlite), `$1` (postgres), `@p1` (mssql). Booleans are `1` / `0` for mssql and sqlite.
- **Identifiers** are quoted per dialect (`"x"`, `` `x` ``, `[x]`), come only from the declared fields' `column ?? id`, and must match `^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$` or `toSql` throws `FilterError` — a column name is never quoted around.
- **Text** matches case-insensitively: `ILIKE` (postgres) or `LOWER(col) LIKE LOWER(?)`, with `%`, `_` and `\` in the value escaped and `ESCAPE '\'` (written `'\\'` for MySQL, whose string literals escape the backslash). `equals` on text compares `LOWER` both sides.
- Ranges are `BETWEEN` / `NOT BETWEEN`; lists `IN (?, ?)`; _is empty_ is `IS NULL` (text: `IS NULL OR = ''`).
- Nesting is parenthesised; a negated group is `NOT (…)`.
- **Missing values** follow the predicate (§9): only the negative operators match one, negated or not. _Not equals_, _not contains_, _not between_ and _is none of_ are `(col IS NULL OR …)`; under a `NOT`, every other comparison is `(col IS NOT NULL AND …)`, so no condition is ever SQL's "unknown". For number, date, select and boolean columns only `NULL` is missing.
- `inline: true` writes values into the text with single quotes doubled, for display and logging only — documented, tested, never for execution.

## 8. MongoDB

`toMongo` → a query document: `$and` / `$or` of the parts (a lone part is not wrapped), `$nor: [body]` for a negated group, `{ $regex, $options: "i" }` for text (value regex-escaped; inside `$not` for "not contains", never a `RegExp`, which JSON loses), `$gte`/`$lte` for between, `$or` of `null`, `$lt` and `$gt` for not between (a missing value matches it), `$in`/`$nin`, `null` / `""` for empty. `{}` when empty. `column` names the key.

## 9. OData and predicate

`toOData` → a `$filter` string (`contains(tolower(name),tolower('x'))`, `age ge 1 and age le 5`, `not (…)`, strings with quotes doubled, dates as bare ISO literals); `""` when empty. A null follows the predicate: _not contains_ and _not between_ say `name eq null or`, and under a `not` a string match says `name ne null and`, because a string function of null is null. `toPredicate` → `(row) => boolean` over rows keyed by field id: text is case- and diacritic-blind (the shared `foldText`), numbers compare numerically, dates and everything else as text (ISO dates sort as text; a `Date` in a `date` or `partial-date` field is its UTC day, an invalid one is no value), a missing value matches only the negative operators (`not-equals`, `not-between`, `is-empty`, …); an empty filter passes every row. `formatFilter(group, fields, format, dialect)` renders any output as display text.

## 10. The component

`<Filter label fields bind:value messages onChange? format? dialect? maxDepth? readonly? />`.

- **Markup**: root `div.filter[role=group][aria-label]`; each level `div.filter-group[role=group]` named `messages.group(depth)` with a header (`select.filter-combinator`, `label.filter-not`, a remove button for nested groups), `ul.filter-rules` of `li.filter-item`, and `div.filter-group-actions` (add condition, add group). A condition is `div.filter-rule[role=group]` named `messages.rule(n)` — the number is its place in reading order across the whole filter — holding `select.filter-field`, `select.filter-operator`, the value editor, and `button.filter-remove-rule-button`.
- **Value editors** follow the field: `input[type=text|number|date].filter-value`, `select.filter-value` for one choice, `div.filter-choices[role=group]` of checkboxes for _is one of_, two inputs (`.filter-value`, `.filter-value-to`; named `messages.valueFrom` / `valueTo`) for a range, none for operators without a value.
- **State** is the immutable `value` (bindable) and `onChange(group)`; every edit is a new object. Changing the field or operator follows §4.
- **Focus**: adding a condition focuses its field select; adding a group focuses its first condition; removing returns focus to the group's _Add condition_.
- **Summary and remove all** (tasks.md P40-T10): with `messages.summary`, `p.filter-summary` above the builder reads `messages.summary(count)`, the number of conditions in the whole filter ("Conditions: 3"; a template in the label packs, so no plural is built). With `messages.clearAll`, `button.filter-clear-all` removes every condition and group and the top level's _Not_, keeping its _and_ / _or_ (`clearFilter`); it is shown only when there is something to remove and the filter is not `readonly`, and focus then moves to the top level's _Add condition_.
- **Undo remove all** (tasks.md P48-T11): with `messages.undoClearAll`, `button.filter-undo-clear-all` takes the remove-all button's place after a remove all, and puts back the filter as it was, announcing `messages.allRestored` and moving focus to the remove-all button, which is back. One level: the next edit, or a different `value` from the consumer, takes it away.
- **Announcements** (polite status region, only for labels that are given): `ruleAdded(n)`, `ruleRemoved(n)`, `groupAdded(depth)`, `groupRemoved(depth)`, `allRemoved`, `allRestored`.
- **`format`** (with `messages.output`) shows the filter as text in a named group (`pre.filter-output-text`, `data-format`), recomputed from the normalised tree; `dialect` applies to SQL.
- **`readonly`**: controls are disabled / read-only and add and remove buttons are not rendered. **`maxDepth`** (default 3) removes _Add group_ at the deepest level.
- **i18n**: every string is in `messages`; operator names come from `messages.operatorName(op, field)`; there is no default English and no default locale.
- **SSR-safe**, no browser APIs outside event handlers and focus.

## 11. Acceptance

Tests §8.1–§8.32 in `Filter.test.ts`; the model's tests in `filter-model.test.ts` (operators, editing, validation, predicate, JSON round trip, the SQL dialects, quoting, escaping and the injection cases, MongoDB, OData); `search-text.test.ts` for the shared text folding.

## 12. Sources

- [OWASP SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) — parameterised values, identifier allow-listing.
- [WAI-ARIA APG: Grouping and landmarks](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) — named groups for repeated controls.
- [OData 4.01 URL conventions: `$filter`](https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part2-url-conventions.html).
- [MongoDB query operators](https://www.mongodb.com/docs/manual/reference/operator/query/).

## 13. Language and direction

`ALL_OPERATORS` lists every operator id so an app can assert that its `messages.operatorName` names them all in each language (an unnamed operator would show its id). The component is tested with a complete Chinese bundle (no English word in anything a user reads or hears, other than the code in the output) and right to left (the same controls in the same order; no physical `left` / `right` in an inline style; the builder is native `<select>`s, inputs and buttons, so the browser handles their direction and there is no arrow-key model to flip).
