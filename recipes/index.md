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

| Recipe                                                                                                | Shows                                                                                                  |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [back-link/flush-above-the-heading](back-link/flush-above-the-heading.html)                           | A back link with no space above and 1.5rem below, straight above the heading                           |
| [breadcrumb-nav/flush-above-the-heading](breadcrumb-nav/flush-above-the-heading.html)                 | A breadcrumb with no space above and 1.5rem below, straight above the heading                          |
| [field/required](field/required.html)                                                                 | A required text field with a hint                                                                      |
| [field/disabled](field/disabled.html)                                                                 | A disabled field that says why it cannot change                                                        |
| [field/with-error](field/with-error.html)                                                             | An error message linked with `aria-describedby` and `aria-errormessage`                                |
| [field/with-validity](field/with-validity.html)                                                       | Native validation with `:user-invalid`, the error linked once shown                                    |
| [field/input-group](field/input-group.html)                                                           | A number with a currency sign beside it                                                                |
| [field/autocomplete](field/autocomplete.html)                                                         | `autocomplete` tokens for names (WCAG 1.3.5)                                                           |
| [field/combobox](field/combobox.html)                                                                 | A labelled combobox with a hint                                                                        |
| [field/textarea](field/textarea.html)                                                                 | A text area with a hint                                                                                |
| [field/select](field/select.html)                                                                     | A labelled select                                                                                      |
| [field/checkbox](field/checkbox.html)                                                                 | One checkbox with its label                                                                            |
| [field/switch](field/switch.html)                                                                     | A switch named by visible text                                                                         |
| [field/slider](field/slider.html)                                                                     | A range with its scale explained in the hint                                                           |
| [field/number-field](field/number-field.html)                                                         | A number with limits                                                                                   |
| [checkbox-group/select-all-that-apply](checkbox-group/select-all-that-apply.html)                     | Several checkboxes in a fieldset with a hint                                                           |
| [checkbox-group/select-all](checkbox-group/select-all.html)                                           | A "Select all" checkbox, indeterminate when some are chosen, never submitted                           |
| [qr-code-image/pairing-code](qr-code-image/pairing-code.html)                                         | Pair a device: the code as text beside the QR, a timer that is not live, revoke per device             |
| [radio-group/one-choice](radio-group/one-choice.html)                                                 | One choice in a radio group                                                                            |
| [radio-group/conditional-question](radio-group/conditional-question.html)                             | A follow-up question shown for one answer, with "Not sure"                                             |
| [alert/restored-draft](alert/restored-draft.html)                                                     | A notice that a saved draft filled in the form, with keep or start again                               |
| [card/whole-card-link](card/whole-card-link.html)                                                     | The whole card as one link, with a button that keeps its own target                                    |
| [card/download-card](card/download-card.html)                                                         | A document as a card: its type, size and language in words, said with its title                        |
| [card/publication-card](card/publication-card.html)                                                   | A publication as a card: kind and dates in words, and another format as its own link                   |
| [collection-list/whole-item-link](collection-list/whole-item-link.html)                               | Each list item as one link, with other links in it that keep their own targets                         |
| [chat-composer/scheduled-message](chat-composer/scheduled-message.html)                               | Send a message later: the time zone is a choice, never assumed                                         |
| [skip-link/to-main-content](skip-link/to-main-content.html)                                           | A skip link that works with no script, at the inline start, ringed in forced colours                   |
| [command/scoped-search](command/scoped-search.html)                                                   | A prefix chooses what is searched: the listbox relabelled, the scope said once                         |
| [document-list/changed-files](document-list/changed-files.html)                                       | The files an agent reply changed: counts as text, colour as decoration, one undo                       |
| [form/complete-form](form/complete-form.html)                                                         | An error summary linking to the field in error, and a submit button                                    |
| [article-layout/accessibility-statement](article-layout/accessibility-statement.html)                 | An accessibility statement page with the headings of the EU model                                      |
| [information-callout/acknowledgement-of-country](information-callout/acknowledgement-of-country.html) | An Acknowledgement of Country in a labelled `<aside>` with the nation's name in its own `lang`         |
| [bar-chart/about-the-data](bar-chart/about-the-data.html)                                             | A chart with its source, last-updated date, methods link and suppression note                          |
| [line-chart/points-on-the-table](line-chart/points-on-the-table.html)                                 | A chart stepped through on its data table, the point ringed                                            |
| [sortable-list/drag](sortable-list/drag.html)                                                         | Dragging by a handle on top of the move buttons, with its limits                                       |
| [tool-call/permission-request](tool-call/permission-request.html)                                     | An agent asks before acting: the action and target named, Allow and Deny, a timeout denies             |
| [grid/without-style-attribute](grid/without-style-attribute.html)                                     | A card grid and a semantic list laid out from `data-*`, under a strict style policy                    |
| [check-list/searchable-checklist](check-list/searchable-checklist.html)                               | A long checklist with a search: hidden ticks kept, empty apart from no matches, your counts            |
| [field/people-picker](field/people-picker.html)                                                       | A select for a few people, a combobox for many: ids not names, two people with one name, a failed save |
| [dialog/deferred-content](dialog/deferred-content.html)                                               | A dialog that opens at once and loads its content: Escape while loading, Retry and Close               |
| [dialog/form-with-confirmation](dialog/form-with-confirmation.html)                                   | A long form whose fields scroll between its heading and buttons, and a question before losing work     |
| [dialog/resolve-conflicts](dialog/resolve-conflicts.html)                                             | Conflicts settled one by one: focus goes to the next, never onto a button, and nothing saves itself    |
| [drawer/scroll-lock](drawer/scroll-lock.html)                                                         | Two CSS rules that stop the page behind a modal from scrolling, with no sideways jump                  |
| [alert/error-with-retry](alert/error-with-retry.html)                                                 | A page error with an icon, a heading, Try again and a dismiss button, laid out by the themes           |
| [alert/inline-message](alert/inline-message.html)                                                     | A short inline message with no actions, which leave no gap                                             |
| [toast/dismissible-with-a-timer](toast/dismissible-with-a-timer.html)                                 | A confirmation that goes by itself, held while it is being read, and a warning that stays              |
| [rail-nav/scrolling-sidebar](rail-nav/scrolling-sidebar.html)                                         | A folded rail that scrolls: each label beside its icon, never cut off, in its own language             |
| [checkbox-input/sizes](checkbox-input/sizes.html)                                                     | The theme's checkbox, a 24px one in a dense table and a 40px roomy form choice                         |
| [flex-stack/stack-cluster-inset](flex-stack/stack-cluster-inset.html)                                 | Named theme gaps: a tight field stack, actions that wrap in order, an inset panel                      |
| [flex-stack/on-a-list-or-form](flex-stack/on-a-list-or-form.html)                                     | The same classes on a form and a list, with no wrapper                                                 |
| [grid/columns-by-container-width](grid/columns-by-container-width.html)                               | One to three columns by container width, a column limit, equal rows, a long Welsh heading              |
| [splitter/static-and-resizable-split](splitter/static-and-resizable-split.html)                       | A static two-column split, and a resizable one whose card grid drops columns as it is dragged          |
| [header/page-header](header/page-header.html)                                                         | A page header: one heading, a summary, actions in source order and a notice, at every width            |
| [footer/sticky-footer](footer/sticky-footer.html)                                                     | A pinned footer with a form's actions: notices that scroll, empty collapses, the last field kept clear |
| [sidebar/app-shell](sidebar/app-shell.html)                                                           | Skip link, header, navigation in a foldable column or a drawer, main, sidebar and footer               |
| [diff/record-comparison](diff/record-comparison.html)                                                 | Two versions of a record: two labelled values per field and a choice, stacked when narrow              |
| [tool-bar/hides-on-scroll](tool-bar/hides-on-scroll.html)                                             | A fixed toolbar that goes on scroll, and never while the keyboard is in it                             |
| [button/unsaved-changes](button/unsaved-changes.html)                                                 | A bar of unsaved changes: a labelled region, one status line, focus kept through a retry               |
| [summary-list/change-summary](summary-list/change-summary.html)                                       | Terms with their own actions, and a list of named changes: added, removed and reordered                |
| [skeleton/loading-list](skeleton/loading-list.html)                                                   | A loading list: placeholders, one status message, then cards or an empty state                         |
| [step-list/form-steps](step-list/form-steps.html)                                                     | A form asked one step at a time: progress said in words, focus on each step's heading                  |
| [table/narrow-cards](table/narrow-cards.html)                                                         | A table row on a wide screen and its card on a narrow one                                              |
| [table/row-details](table/row-details.html)                                                           | A row whose button opens its details in a second row, across every column                              |
| [table/sortable-columns](table/sortable-columns.html)                                                 | Column headings that sort the rows, with the state on the heading                                      |
| [collection-list/independent-actions](collection-list/independent-actions.html)                       | A single-link card beside an item whose actions keep their own targets                                 |
| [screen-reader-span/speech-separators](screen-reader-span/speech-separators.html)                     | A link and its hidden new-tab hint, a heading and its caption, kept apart by a no-break space          |
| [button/staff-density](button/staff-density.html)                                                     | Staff density: a 32px compact action beside a 40px standard one, and the staff type scale              |
| [button/density-levels](button/density-levels.html)                                                   | Seven density levels, from a stylus-dense staff tool to 56px targets, and two target sizes             |
| [expander/expandable-rows](expander/expandable-rows.html)                                             | Rows that open by their summary, with Move and Edit beside the button, never inside it                 |
| [button/show-more-when-clipped](button/show-more-when-clipped.html)                                   | Show more only when the clamp clips the text, measured again on resize, language and font load         |
| [inline-edit-form/inline-create](inline-edit-form/inline-create.html)                                 | Add in place: a fresh draft after success; cancel the full editor and the title and focus come back    |
| [tag-input-div/controlled-tags](tag-input-div/controlled-tags.html)                                   | Tags apart from the draft: a refused tag stays typed, rename with Cancel, focus kept after removal     |
| [text-area-input/outline-editor](text-area-input/outline-editor.html)                                 | An outline trial: ids and depth, refused actions say why, the row followed after a move, Undo          |

Each component's page on the site lists the recipes that use it, and its `/r/{slug}.json` manifest has a `recipes`
array, and the site's `/recipes/` page (with its `/recipes.md` twin) lists them all; `bin/generate-api-docs` writes
both from the front matter above.

---

Lily™ and Lily Design System™ are trademarks.
