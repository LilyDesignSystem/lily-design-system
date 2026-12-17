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

## The recipes

| Recipe                                                                            | Shows                                                                                               |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [field/required](field/required.html)                                             | A required text field with a hint                                                                   |
| [field/disabled](field/disabled.html)                                             | A disabled field that says why it cannot change                                                     |
| [field/with-error](field/with-error.html)                                         | An error message linked with `aria-describedby` and `aria-errormessage`                             |
| [field/with-validity](field/with-validity.html)                                   | Native validation with `:user-invalid`, the error linked once shown                                 |
| [field/input-group](field/input-group.html)                                       | A number with a currency sign beside it                                                             |
| [field/autocomplete](field/autocomplete.html)                                     | `autocomplete` tokens for names (WCAG 1.3.5)                                                        |
| [field/combobox](field/combobox.html)                                             | A labelled combobox with a hint                                                                     |
| [field/textarea](field/textarea.html)                                             | A text area with a hint                                                                             |
| [field/select](field/select.html)                                                 | A labelled select                                                                                   |
| [field/checkbox](field/checkbox.html)                                             | One checkbox with its label                                                                         |
| [field/switch](field/switch.html)                                                 | A switch named by visible text                                                                      |
| [field/slider](field/slider.html)                                                 | A range with its scale explained in the hint                                                        |
| [field/number-field](field/number-field.html)                                     | A number with limits                                                                                |
| [checkbox-group/select-all-that-apply](checkbox-group/select-all-that-apply.html) | Several checkboxes in a fieldset with a hint                                                        |
| [qr-code-image/pairing-code](qr-code-image/pairing-code.html)                     | Pair a device: the code as text beside the QR, a timer that is not live, revoke per device          |
| [expander/expandable-rows](expander/expandable-rows.html)                         | Rows that open by their summary, with Move and Edit beside the button, never inside it              |
| [button/show-more-when-clipped](button/show-more-when-clipped.html)               | Show more only when the clamp clips the text, measured again on resize, language and font load      |
| [inline-edit-form/inline-create](inline-edit-form/inline-create.html)             | Add in place: a fresh draft after success; cancel the full editor and the title and focus come back |
| [tag-input-div/controlled-tags](tag-input-div/controlled-tags.html)               | Tags apart from the draft: a refused tag stays typed, rename with Cancel, focus kept after removal  |
| [text-area-input/outline-editor](text-area-input/outline-editor.html)             | An outline trial: ids and depth, refused actions say why, the row followed after a move, Undo       |
| [radio-group/one-choice](radio-group/one-choice.html)                             | One choice in a radio group                                                                         |
| [radio-group/conditional-question](radio-group/conditional-question.html)         | A follow-up question shown for one answer, with "Not sure"                                          |
| [alert/restored-draft](alert/restored-draft.html)                                 | A notice that a saved draft filled in the form, with keep or start again                            |
| [card/whole-card-link](card/whole-card-link.html)                                 | The whole card as one link, with a button that keeps its own target                                 |
| [collection-list/whole-item-link](collection-list/whole-item-link.html)           | Each list item as one link, with other links in it that keep their own targets                      |
| [chat-composer/scheduled-message](chat-composer/scheduled-message.html)           | Send a message later: the time zone is a choice, never assumed                                      |
| [skip-link/to-main-content](skip-link/to-main-content.html)                       | A skip link that works with no script, at the inline start, ringed in forced colours                |
| [command/scoped-search](command/scoped-search.html)                               | A prefix chooses what is searched: the listbox relabelled, the scope said once                      |
| [document-list/changed-files](document-list/changed-files.html)                   | The files an agent reply changed: counts as text, colour as decoration, one undo                    |
| [form/complete-form](form/complete-form.html)                                     | An error summary linking to the field in error, and a submit button                                 |
| [line-chart/points-on-the-table](line-chart/points-on-the-table.html)             | A chart stepped through on its data table, the point ringed                                         |
| [sortable-list/drag](sortable-list/drag.html)                                     | Dragging by a handle on top of the move buttons, with its limits                                    |
| [tool-call/permission-request](tool-call/permission-request.html)                 | An agent asks before acting: the action and target named, Allow and Deny, a timeout denies          |
| [grid/without-style-attribute](grid/without-style-attribute.html)                 | A card grid and a semantic list laid out from `data-*`, under a strict style policy                 |
| [check-list/searchable-checklist](check-list/searchable-checklist.html)           | A long checklist with a search: hidden ticks kept, empty apart from no matches, your counts         |

Each component's page on the site lists the recipes that use it, and its `/r/{slug}.json` manifest has a `recipes`
array, and the site's `/recipes/` page (with its `/recipes.md` twin) lists them all; `bin/generate-api-docs` writes
both from the front matter above.

---

Lily™ and Lily Design System™ are trademarks.
