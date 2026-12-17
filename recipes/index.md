# Recipes

Small, copy-paste compositions of Lily™ catalog components: the layer between one component and a composed page
(tasks.md P22-T27, [spec/lessons/coss-ui](../spec/lessons/coss-ui/index.md) item 1).

Each recipe is `recipes/{component-slug}/{name}.html`: a front-matter block and a framework-neutral, semantic-HTML
snippet in the HTML catalog's markup. The directory is the recipe's own component; `components` lists every catalog
component it uses, so a recipe can be shown on each of their pages.

```html
---
title: "Field: required"
components: [field, label, text-input, hint]
tags: [form, required]
---

<div
  class="field"
  data-required="true"
>
  …
</div>
```

## Rules

- Compose catalog components only: every element's first class is a listed component, or a sub-class of one
  (`{slug}-…`).
- No new CSS, and no strings beyond realistic placeholder content, which a consumer replaces with their own words.
- Every control has an accessible name, and every `id` that `for`, `aria-labelledby`, `aria-describedby`,
  `aria-errormessage`, `aria-controls` or `href="#…"` names exists.
- An error message is linked from `aria-describedby` only once it is shown: a hidden element named there is still read
  out.
- `bin/check-recipes` (in `bin/test`) enforces all of these.

## Metadata header

So that a developer or a coding assistant can adapt a tested recipe without copying private selectors or inventing an
API (tasks.md P96-T19, from the Roadmaps tracker's "How to make the examples useful to teams and coding assistants"), a
recipe may carry four more front-matter keys. A recipe that has one has all four; every recipe added since P96-T19 has
them.

```yaml
built-against: ["@lilydesignsystem/svelte-headless@0.21.0", "@lilydesignsystem/themes@0.14.0"]
imports: [Diff]
theme-groups: [Diff]
keyboard-tests: [lily-design-system-svelte-sveltekit-examples/e2e/record-comparison.spec.ts]
extensions: [a choose-all-from-one-source button]
```

- `built-against`: the package versions the recipe and its tests were last run against, `name@x.y.z`.
- `imports`: the public imports it needs, as catalog PascalCase names (the same export in every catalog).
- `theme-groups`: the smallest set of theme sections that styles it, by their heading in `themes/light.css`
  (`Summary list`, `Whole-card link`, `Screen-reader-only`).
- `keyboard-tests`: the browser tests that check its keyboard and screen-reader behaviour.
- `extensions` (optional): suggested extensions, which are ideas, not released props.

The expected HTML is the recipe's markup. Its opening comment says which data the host provides and which events it
emits. `bin/check-recipes` fails a header that is half there, a package that is not in the repository or is newer
than here, an import that is not a catalog component, a theme group that is not a section heading, or a test file that
does not exist. The site's `/recipes/` page shows the header above each recipe.

## The recipes

| Recipe                                                                            | Shows                                                                                       |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [field/required](field/required.html)                                             | A required text field with a hint                                                           |
| [field/disabled](field/disabled.html)                                             | A disabled field that says why it cannot change                                             |
| [field/with-error](field/with-error.html)                                         | An error message linked with `aria-describedby` and `aria-errormessage`                     |
| [field/with-validity](field/with-validity.html)                                   | Native validation with `:user-invalid`, the error linked once shown                         |
| [field/input-group](field/input-group.html)                                       | A number with a currency sign beside it                                                     |
| [field/autocomplete](field/autocomplete.html)                                     | `autocomplete` tokens for names (WCAG 1.3.5)                                                |
| [field/combobox](field/combobox.html)                                             | A labelled combobox with a hint                                                             |
| [field/textarea](field/textarea.html)                                             | A text area with a hint                                                                     |
| [field/select](field/select.html)                                                 | A labelled select                                                                           |
| [field/checkbox](field/checkbox.html)                                             | One checkbox with its label                                                                 |
| [field/switch](field/switch.html)                                                 | A switch named by visible text                                                              |
| [field/slider](field/slider.html)                                                 | A range with its scale explained in the hint                                                |
| [field/number-field](field/number-field.html)                                     | A number with limits                                                                        |
| [checkbox-group/select-all-that-apply](checkbox-group/select-all-that-apply.html) | Several checkboxes in a fieldset with a hint                                                |
| [qr-code-image/pairing-code](qr-code-image/pairing-code.html)                     | Pair a device: the code as text beside the QR, a timer that is not live, revoke per device  |
| [radio-group/one-choice](radio-group/one-choice.html)                             | One choice in a radio group                                                                 |
| [radio-group/conditional-question](radio-group/conditional-question.html)         | A follow-up question shown for one answer, with "Not sure"                                  |
| [alert/restored-draft](alert/restored-draft.html)                                 | A notice that a saved draft filled in the form, with keep or start again                    |
| [card/whole-card-link](card/whole-card-link.html)                                 | The whole card as one link, with a button that keeps its own target                         |
| [collection-list/whole-item-link](collection-list/whole-item-link.html)           | Each list item as one link, with other links in it that keep their own targets              |
| [chat-composer/scheduled-message](chat-composer/scheduled-message.html)           | Send a message later: the time zone is a choice, never assumed                              |
| [skip-link/to-main-content](skip-link/to-main-content.html)                       | A skip link that works with no script, at the inline start, ringed in forced colours        |
| [command/scoped-search](command/scoped-search.html)                               | A prefix chooses what is searched: the listbox relabelled, the scope said once              |
| [document-list/changed-files](document-list/changed-files.html)                   | The files an agent reply changed: counts as text, colour as decoration, one undo            |
| [form/complete-form](form/complete-form.html)                                     | An error summary linking to the field in error, and a submit button                         |
| [line-chart/points-on-the-table](line-chart/points-on-the-table.html)             | A chart stepped through on its data table, the point ringed                                 |
| [sortable-list/drag](sortable-list/drag.html)                                     | Dragging by a handle on top of the move buttons, with its limits                            |
| [tool-call/permission-request](tool-call/permission-request.html)                 | An agent asks before acting: the action and target named, Allow and Deny, a timeout denies  |
| [grid/without-style-attribute](grid/without-style-attribute.html)                 | A card grid and a semantic list laid out from `data-*`, under a strict style policy         |
| [check-list/searchable-checklist](check-list/searchable-checklist.html)           | A long checklist with a search: hidden ticks kept, empty apart from no matches, your counts |
| [diff/record-comparison](diff/record-comparison.html)                             | Two versions of a record: two labelled values per field and a choice, stacked when narrow   |
| [button/unsaved-changes](button/unsaved-changes.html)                             | A bar of unsaved changes: a labelled region, one status line, focus kept through a retry    |
| [summary-list/change-summary](summary-list/change-summary.html)                   | Terms with their own actions, and a list of named changes: added, removed and reordered     |
| [skeleton/loading-list](skeleton/loading-list.html)                               | A loading list: placeholders, one status message, then cards or an empty state              |
| [table/narrow-cards](table/narrow-cards.html)                                     | A table row on a wide screen and its card on a narrow one                                   |
| [collection-list/independent-actions](collection-list/independent-actions.html)   | A single-link card beside an item whose actions keep their own targets                      |

Each component's page on the site lists the recipes that use it, and its `/r/{slug}.json` manifest has a `recipes`
array, and the site's `/recipes/` page (with its `/recipes.md` twin) lists them all; `bin/generate-api-docs` writes
both from the front matter above.

---

Lily™ and Lily Design System™ are trademarks.
