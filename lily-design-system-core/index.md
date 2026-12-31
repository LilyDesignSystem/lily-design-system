# Lily Design System™: core

`@lilydesignsystem/core` holds the framework-neutral logic that Lily's larger helper packages share. It has no dependencies and
no user-facing text.

You do not usually install it yourself: a helper package that needs it depends on it. It exists so that an application using
several helpers bundles this logic once.

> Not published yet, and no helper depends on it yet. See [spec/headless-improvements](../spec/headless-improvements/index.md).

## Modules

Import one module at a time; there is no root import.

```js
import { matchesSearch } from "@lilydesignsystem/core/search-text";

matchesSearch("Zoë Müller", "zoe mull"); // true
```

| Module            | Holds                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| `cell-types`      | The values a cell or field holds (dates, times, links, people, files), their checks and their text. |
| `dev-warning`     | A console warning, once, in development builds, for a missing name or an old prop.                  |
| `direction`       | Whether an element is right-to-left, and the arrow key that means "forward" there.                  |
| `edit-history`    | Undo and redo of edits, and the hand-over of an edit to a save that may fail.                       |
| `edit-press`      | Which press opens a cell editor, so a press that ends one edit does not start another.              |
| `editor-keys`     | Shortcut and tool bar keys of the text editors.                                                     |
| `export-data`     | CSV, TSV and XLSX files, and a table on the clipboard, with formula injection guarded.              |
| `grid-navigation` | Arrow, Home, End and Page keys in a grid.                                                           |
| `search-text`     | Search that ignores case and accents, and the matched parts to mark.                                |
| `typeahead`       | Moving to an item by typing its first letters.                                                      |
| `typed-fields`    | A record's fields: drafts, parsing, checking and export.                                            |

## Stability

Before 1.0, a minor version may change a module, and a helper names the minor versions it accepts. A module is added when two
helper packages of one framework use it. Names in `cell-types` begin with `DataGrid` because the data grid had them first.

## Source

The modules and their tests are in [`shared/`](https://github.com/LilyDesignSystem/lily-design-system/tree/main/shared).
`npm run build` compiles them from there; nothing is copied into this directory.

---

Lily™ and Lily Design System™ are trademarks.
