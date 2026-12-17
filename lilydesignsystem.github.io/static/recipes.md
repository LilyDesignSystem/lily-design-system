# Recipes

Small copy-paste compositions of Lily catalog components, between one component and a whole page.
Replace the placeholder words with your own. Generated from the repository's `recipes/` directory.

## Alert: a draft restored from an earlier visit

Uses [alert](https://lilydesignsystem.com/components/alert/), [button](https://lilydesignsystem.com/components/button/). Tags: form, draft, status. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/alert/restored-draft.html).

```html
<!-- Say so when a form fills itself from a saved draft, rather than showing answers the person does not remember giving. A
     polite status, not an interruption: role="status" and aria-live="polite". "Start again" clears the draft through the app's
     own code; "Keep my answers" only hides this notice. Where the draft is kept (this device only, or the person's account) is
     the app's to say, in its own words. -->
<div
  class="alert"
  data-type="info"
  role="status"
  aria-live="polite"
  aria-atomic="true"
>
  <p>We filled in the answers you saved on this device on 24 November.</p>
  <button
    class="button"
    type="button"
  >
    Keep my answers
  </button>
  <button
    class="button"
    type="button"
  >
    Start again
  </button>
</div>
```

## Button: Show more, only when the text is clipped

Uses [button](https://lilydesignsystem.com/components/button/). Tags: long text, clamp, truncation, disclosure, measure. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/button/show-more-when-clipped.html).

```html
<!-- Long text clamped to a few lines, with "Show more" only when the clamp cuts something off (tasks.md P96-T15, from
     the Roadmaps tracker's "Reading and editing records"). The line limit is your CSS: clamp the text while it has
     data-clamped (display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden). Your script measures
     it (scrollHeight greater than clientHeight) and draws the button only when it is clipped. Measure again when the box
     is resized (a ResizeObserver), when the text changes, as a language change does (a MutationObserver), and when a font
     finishes loading (document.fonts "loadingdone": a clamped box keeps its height, so a resize is not seen). While the
     text is open, keep "Show less", even if it would now fit; after it is pressed, keep the button while it has focus,
     and remove it only once focus moves on. Stop every observer while the text is open. Name the button for its text
     ("Show more of the summary"). Svelte: the ClippedText composition in the /expandable-rows example. -->
<div>
  <div
    id="summary-text"
    data-clamped
  >
    Pharmacies receive prescriptions from GP practices electronically, without paper. A person can choose a pharmacy near
    home or work, and change it at any time.
  </div>
  <button
    class="button"
    type="button"
    aria-expanded="false"
    aria-controls="summary-text"
  >
    Show more of the summary
  </button>
</div>
```

## Card: the whole card as one link

Uses [card](https://lilydesignsystem.com/components/card/), [button](https://lilydesignsystem.com/components/button/). Tags: card, navigation, link. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/card/whole-card-link.html).

```html
<!-- One link, in the heading, carries data-lily-card-link: the theme's shared "Whole-card link" section stretches
     its target over the card and draws the focus ring round the card. The link's text is the card's name, so a
     screen reader hears one link, not the whole card read as a link. Anything else interactive inside the card,
     such as the button here, stays above the link and keeps its own target. In a framework catalog, card's own heading does the
     same with href and wholeCardLink. -->
<div class="card">
  <h3>
    <a
      href="/appointments/2026-11-24"
      data-lily-card-link
      >Physiotherapy, 24 November</a
    >
  </h3>
  <p>10:30 at Riverside Health Centre, with Sam Okoro.</p>
  <button
    class="button"
    type="button"
  >
    Add to calendar
  </button>
</div>
```

## Chat composer: send a message later

Uses [chat-composer](https://lilydesignsystem.com/components/chat-composer/), [date-time-local-input](https://lilydesignsystem.com/components/date-time-local-input/), [select](https://lilydesignsystem.com/components/select/). Tags: chat, schedule, time-zone, date. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/chat-composer/scheduled-message.html).

```html
<!-- Schedule a message (tasks.md P82-T7, from spec/lessons/cresoedit). The time and its time zone go in the composer's
     slot, before the message. A datetime-local input has no zone, so the zone is its own required choice with nothing
     selected: the person's own zone is never assumed (AGENTS/internationalization.md). Once both are set, a line says the
     send time in words with the zone named; sending without a zone says what is missing instead of guessing. Zone
     names can come from shared/zone-names (CLDR) or the time-zone picker helper. -->
<form class="chat-composer">
  <input
    class="date-time-local-input"
    type="datetime-local"
    aria-label="Send at"
    value="2026-12-14T09:00"
  />
  <select
    class="select"
    aria-label="Time zone"
    required
  >
    <option
      value=""
      selected
    >
      Choose a time zone
    </option>
    <option value="Europe/London">London</option>
    <option value="Africa/Lagos">Lagos</option>
    <option value="Asia/Tokyo">Tokyo</option>
    <option value="America/Sao_Paulo">São Paulo</option>
  </select>
  <p role="status">Choose a time zone to schedule this message.</p>
  <textarea
    class="chat-composer-input"
    aria-label="Message"
    rows="1"
  >
Happy birthday!</textarea>
  <button
    class="chat-composer-button"
    type="submit"
    data-state="send"
  >
    <span class="chat-composer-button-label">Schedule</span>
  </button>
</form>
```

## Check list: searchable, with ticks a search cannot lose

Uses [check-list](https://lilydesignsystem.com/components/check-list/), [fieldset](https://lilydesignsystem.com/components/fieldset/), [search-input](https://lilydesignsystem.com/components/search-input/), [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [button](https://lilydesignsystem.com/components/button/). Tags: search, filter, checklist, assign, counts. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/check-list/searchable-checklist.html).

```html
<!-- A long checklist with a search (tasks.md P96-T17, from the Roadmaps tracker's "Finding and assigning records").
     Keep the ticked ids apart from the visible results: a choice the search hides stays ticked, and with a form it is
     still sent, here as a hidden input. An empty collection has its own words ("There are no roadmaps yet."), never
     "No roadmaps match your search.", which is only for a search that hides every item. The status line's words and
     plural forms are yours, built from four counts: total, matches, selected and selected-but-hidden. The clear button
     shows while the field has text and puts focus back in the field (Escape in the field does the same). A short list,
     about seven items or fewer, needs no search: leave the field out. Svelte: the /searchable-checklist example. -->
<fieldset class="fieldset">
  <legend>Assigned roadmaps</legend>
  <div>
    <label for="roadmap-search">Search roadmaps</label>
    <input
      class="search-input"
      type="search"
      id="roadmap-search"
      aria-controls="roadmap-list"
      autocomplete="off"
      value="care"
    />
    <button
      class="button"
      type="button"
    >
      Clear search
    </button>
  </div>
  <ol
    class="check-list"
    role="list"
    id="roadmap-list"
  >
    <li class="check-list-item">
      <label for="roadmap-rm-102"
        ><input
          class="checkbox-input"
          type="checkbox"
          id="roadmap-rm-102"
          name="roadmap"
          value="rm-102"
        />
        Cardiac care</label
      >
    </li>
    <li class="check-list-item">
      <label for="roadmap-rm-105"
        ><input
          class="checkbox-input"
          type="checkbox"
          id="roadmap-rm-105"
          name="roadmap"
          value="rm-105"
        />
        Diabetes care</label
      >
    </li>
    <li class="check-list-item">
      <label for="roadmap-rm-107"
        ><input
          class="checkbox-input"
          type="checkbox"
          id="roadmap-rm-107"
          name="roadmap"
          value="rm-107"
          checked
        />
        Eye care</label
      >
    </li>
  </ol>
  <input
    type="hidden"
    name="roadmap"
    value="rm-108"
  />
  <p role="status">3 of 12 roadmaps shown. 2 selected, 1 hidden by the search.</p>
</fieldset>
```

## Checkbox group: select all that apply

Uses [checkbox-group](https://lilydesignsystem.com/components/checkbox-group/), [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [label](https://lilydesignsystem.com/components/label/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, choice. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/checkbox-group/select-all-that-apply.html).

```html
<fieldset
  class="checkbox-group"
  aria-describedby="allergies-hint"
>
  <legend>Do you have any of these allergies?</legend>
  <p
    class="hint"
    id="allergies-hint"
  >
    Select all that apply.
  </p>
  <input
    class="checkbox-input"
    type="checkbox"
    id="allergy-nuts"
    name="allergies"
    value="nuts"
  />
  <label
    class="label"
    for="allergy-nuts"
    >Nuts</label
  >
  <input
    class="checkbox-input"
    type="checkbox"
    id="allergy-penicillin"
    name="allergies"
    value="penicillin"
  />
  <label
    class="label"
    for="allergy-penicillin"
    >Penicillin</label
  >
  <input
    class="checkbox-input"
    type="checkbox"
    id="allergy-latex"
    name="allergies"
    value="latex"
  />
  <label
    class="label"
    for="allergy-latex"
    >Latex</label
  >
</fieldset>
```

## Collection list: each item as one link

Uses [collection-list](https://lilydesignsystem.com/components/collection-list/), [collection-list-item](https://lilydesignsystem.com/components/collection-list-item/), [tag](https://lilydesignsystem.com/components/tag/). Tags: list, navigation, link. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/collection-list/whole-item-link.html).

```html
<!-- One link per item, in its heading, carries data-lily-item-link: the theme's shared "Whole-item link" section
     stretches its target over the <li> and draws the focus ring round the item. The link's text is the item's name,
     so a screen reader hears one short link, not the whole row read as a link. Anything else interactive in the
     item, such as the series and location links here, stays above it and keeps its own target. The status tags are
     text, not part of the link's name. The chevron is decoration (the link already says where it goes), so it is
     aria-hidden; mirror it for right-to-left in your own CSS. A list, not a stack of divs, so a screen reader says
     how many items there are. In a framework catalog, collection-list-item's own heading does the same with href and
     wholeItemLink. -->
<ul class="collection-list">
  <li class="collection-list-item">
    <h3>
      <a
        href="/sessions/2026-12-15-morning"
        data-lily-item-link
        >Children's routine immunisations, morning</a
      >
    </h3>
    <p>
      8am to 5pm.
      <a href="/series/childrens-routine-immunisations">Recurring session</a>
    </p>
    <p>Diphtheria, tetanus, pertussis, polio, Hib and hepatitis B; pneumococcal; rotavirus.</p>
    <p><a href="/locations/four-elms">Four Elms Medical Centre</a></p>
    <p>
      <strong class="tag">To do: 21 of 87</strong>
      <strong class="tag">Free: 11</strong>
    </p>
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
    >
      <path d="M9 6l6 6-6 6"></path>
    </svg>
  </li>
  <li class="collection-list-item">
    <h3>
      <a
        href="/sessions/2026-12-15-afternoon"
        data-lily-item-link
        >Flu vaccinations, afternoon</a
      >
    </h3>
    <p>1pm to 4pm.</p>
    <p>
      <strong class="tag">To do: 40 of 40</strong>
    </p>
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
    >
      <path d="M9 6l6 6-6 6"></path>
    </svg>
  </li>
</ul>
```

## Command palette: a prefix chooses what is searched

Uses [command](https://lilydesignsystem.com/components/command/). Tags: command-palette, search, scope, prefix. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/command/scoped-search.html).

```html
<!-- A command palette whose first character picks the scope (tasks.md P82-T6, from spec/lessons/cresoedit). The
     prefixes are the consumer's: here ">" for commands, "@" for symbols on this page, ":" for a line, and no prefix for
     files. When the scope changes, the listbox is relabelled with the scope's name and the polite status line says it
     once ("Searching symbols"); typing within a scope says nothing. Filtering and the options are the consumer's; the
     component's keys (arrows, Enter, Escape) are unchanged. Say what the prefixes are in visible help text, since a
     prefix nobody knows is a prefix nobody uses. -->
<div
  class="command"
  role="search"
  aria-label="Go to anything"
>
  <input
    type="search"
    autocomplete="off"
    aria-label="Go to anything"
    aria-controls="scoped-command-listbox"
    aria-describedby="scoped-command-help"
    value="@total"
  />
  <p id="scoped-command-help">
    Start with &gt; for commands, @ for symbols, or : for a line number.
  </p>
  <div
    role="listbox"
    id="scoped-command-listbox"
    aria-label="Symbols"
  >
    <div
      role="option"
      aria-selected="false"
    >
      budgetTotal
    </div>
    <div
      role="option"
      aria-selected="false"
    >
      totalByMonth
    </div>
  </div>
  <p role="status">Searching symbols</p>
</div>
```

## Document list: the files an agent reply changed

Uses [document-list](https://lilydesignsystem.com/components/document-list/), [document-list-item](https://lilydesignsystem.com/components/document-list-item/), [button](https://lilydesignsystem.com/components/button/). Tags: ai, agent, files, diff, undo. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/document-list/changed-files.html).

```html
<!-- The files one agent reply changed (tasks.md P82-T5, from spec/lessons/cresoedit). Each file links to its change,
     and its counts are text from the consumer's own template ("12 lines added, 3 removed"), linked to the link with
     aria-describedby, so a screen reader hears them with the file and a forced-colours or colour-blind reader still
     reads them. The bar beside them is decoration only: aria-hidden, drawn by the consumer's CSS from data-added and
     data-removed. One Undo per reply, after its list, described by the reply's heading. Once
     it is used, its button goes, focus moves to that heading (tabindex="-1") and the status line says once what was
     undone. -->
<ul
  class="document-list"
  aria-label="Files changed in this reply"
>
  <li class="document-list-item">
    <a
      href="/changes/412/src/budget.ts"
      aria-describedby="changed-file-1-counts"
      >src/budget.ts</a
    >
    <span
      class="document-list-item-counts"
      id="changed-file-1-counts"
      >12 lines added, 3 removed</span
    >
    <span
      class="document-list-item-bar"
      aria-hidden="true"
      data-added="12"
      data-removed="3"
    ></span>
  </li>
  <li class="document-list-item">
    <a
      href="/changes/412/README.md"
      aria-describedby="changed-file-2-counts"
      >README.md</a
    >
    <span
      class="document-list-item-counts"
      id="changed-file-2-counts"
      >1 line added, 0 removed</span
    >
    <span
      class="document-list-item-bar"
      aria-hidden="true"
      data-added="1"
      data-removed="0"
    ></span>
  </li>
</ul>
<button
  class="button"
  type="button"
>
  Undo the changes from this reply
</button>
<p role="status"></p>
```

## Expander: rows that open, with their own actions

Uses [collection-list](https://lilydesignsystem.com/components/collection-list/), [expander](https://lilydesignsystem.com/components/expander/), [button](https://lilydesignsystem.com/components/button/), [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/). Tags: list, disclosure, rows, actions, roadmap. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/expander/expandable-rows.html).

```html
<!-- A native list whose rows open one at a time (tasks.md P96-T15, from the Roadmaps tracker's "Reading and editing
     records"). Each row's disclosure is one button holding its summary, with aria-expanded and, while open,
     aria-controls; a pointer press anywhere on the summary and Enter or Space both open it. The row's own actions sit
     beside the button in .expander-actions, never inside it: each keeps its own target and tab stop, and pressing one
     never opens or closes the row. Name each action for its row ("Move up Shared care record"), with screen-reader
     text if the visible word is short. Keep the open rows by id, so a moved or filtered row stays open. An open row's
     details are part of the list, not a landmark of their own (no role="region"). Your CSS may stretch the button across
     the summary line, with the actions above it. Svelte: the /expandable-rows example. -->
<ul
  class="collection-list"
  aria-label="Roadmap items"
>
  <li>
    <div class="expander">
      <button
        class="expander-trigger"
        type="button"
        aria-expanded="false"
      >
        Electronic prescriptions in community pharmacies
      </button>
      <div class="expander-actions">
        <button
          class="button"
          type="button"
        >
          Move down <span class="screen-reader-span">Electronic prescriptions in community pharmacies</span>
        </button>
        <button
          class="button"
          type="button"
        >
          Edit <span class="screen-reader-span">Electronic prescriptions in community pharmacies</span>
        </button>
      </div>
    </div>
  </li>
  <li>
    <div class="expander">
      <button
        class="expander-trigger"
        type="button"
        aria-expanded="true"
        aria-controls="row-urgent-care"
      >
        Shared care record for urgent care
      </button>
      <div class="expander-actions">
        <button
          class="button"
          type="button"
        >
          Move up <span class="screen-reader-span">Shared care record for urgent care</span>
        </button>
        <button
          class="button"
          type="button"
        >
          Edit <span class="screen-reader-span">Shared care record for urgent care</span>
        </button>
      </div>
      <div
        class="expander-content"
        id="row-urgent-care"
      >
        <p>Clinicians in urgent care see the medicines and allergies a GP practice has recorded.</p>
      </div>
    </div>
  </li>
</ul>
```

## Field: browser autocomplete

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/). Tags: form, autocomplete. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/autocomplete.html).

```html
<!-- The autocomplete tokens let the browser fill known details (WCAG 1.3.5, Identify Input Purpose). -->
<div class="field">
  <label
    class="label"
    for="given-name"
    >Given name</label
  >
  <input
    class="text-input"
    type="text"
    id="given-name"
    name="given-name"
    autocomplete="given-name"
  />
</div>
<div class="field">
  <label
    class="label"
    for="family-name"
    >Family name</label
  >
  <input
    class="text-input"
    type="text"
    id="family-name"
    name="family-name"
    autocomplete="family-name"
  />
</div>
```

## Field: checkbox

Uses [field](https://lilydesignsystem.com/components/field/), [checkbox-input](https://lilydesignsystem.com/components/checkbox-input/), [label](https://lilydesignsystem.com/components/label/). Tags: form, consent. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/checkbox.html).

```html
<div class="field">
  <input
    class="checkbox-input"
    type="checkbox"
    id="updates"
    name="updates"
    value="yes"
  />
  <label
    class="label"
    for="updates"
    >Send me updates about my appointment</label
  >
</div>
```

## Field: combobox

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [combobox](https://lilydesignsystem.com/components/combobox/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, search. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/combobox.html).

```html
<div class="field">
  <label
    class="label"
    for="medicine"
    >Medicine</label
  >
  <p
    class="hint"
    id="medicine-hint"
  >
    Start typing, then choose from the list.
  </p>
  <div class="combobox">
    <input
      id="medicine"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="false"
      aria-controls="medicine-list"
      aria-describedby="medicine-hint"
    />
    <div
      id="medicine-list"
      role="listbox"
      aria-label="Medicines"
      popover="manual"
    >
      <div
        role="option"
        id="medicine-1"
        data-value="amoxicillin"
      >
        Amoxicillin
      </div>
      <div
        role="option"
        id="medicine-2"
        data-value="atorvastatin"
      >
        Atorvastatin
      </div>
    </div>
  </div>
</div>
```

## Field: disabled

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, disabled. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/disabled.html).

```html
<div class="field">
  <label
    class="label"
    for="member-number"
    >Membership number</label
  >
  <p
    class="hint"
    id="member-number-hint"
  >
    Your number cannot be changed. Contact us if it is wrong.
  </p>
  <input
    class="text-input"
    type="text"
    id="member-number"
    name="member-number"
    value="M-204781"
    disabled
    aria-describedby="member-number-hint"
  />
</div>
```

## Field: input group

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [input-group](https://lilydesignsystem.com/components/input-group/), [number-input](https://lilydesignsystem.com/components/number-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, currency. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/input-group.html).

```html
<div class="field">
  <label
    class="label"
    id="amount-label"
    for="amount"
    >Amount</label
  >
  <p
    class="hint"
    id="amount-hint"
  >
    In euros, to the nearest cent.
  </p>
  <div
    class="input-group"
    role="group"
    aria-labelledby="amount-label"
  >
    <span aria-hidden="true">€</span>
    <input
      class="number-input"
      type="number"
      id="amount"
      name="amount"
      min="0"
      step="0.01"
      inputmode="decimal"
      aria-describedby="amount-hint"
    />
  </div>
</div>
```

## Field: number

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [number-input](https://lilydesignsystem.com/components/number-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, number. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/number-field.html).

```html
<div class="field">
  <label
    class="label"
    for="people"
    >Number of people</label
  >
  <p
    class="hint"
    id="people-hint"
  >
    Up to 8.
  </p>
  <input
    class="number-input"
    type="number"
    id="people"
    name="people"
    min="1"
    max="8"
    step="1"
    inputmode="numeric"
    aria-describedby="people-hint"
  />
</div>
```

## Field: required

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, required. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/required.html).

```html
<div
  class="field"
  data-required="true"
>
  <label
    class="label"
    for="full-name"
    >Full name</label
  >
  <p
    class="hint"
    id="full-name-hint"
  >
    As it appears on your passport.
  </p>
  <input
    class="text-input"
    type="text"
    id="full-name"
    name="full-name"
    autocomplete="name"
    required
    aria-describedby="full-name-hint"
  />
</div>
```

## Field: select

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [select](https://lilydesignsystem.com/components/select/). Tags: form, choice. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/select.html).

```html
<div class="field">
  <label
    class="label"
    for="contact-method"
    >How should we contact you?</label
  >
  <select
    class="select"
    id="contact-method"
    name="contact-method"
  >
    <option value="">Choose one</option>
    <option value="email">Email</option>
    <option value="phone">Phone</option>
    <option value="post">Post</option>
  </select>
</div>
```

## Field: slider

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [range-input](https://lilydesignsystem.com/components/range-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, range. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/slider.html).

```html
<div class="field">
  <label
    class="label"
    for="pain-score"
    >Pain score</label
  >
  <p
    class="hint"
    id="pain-score-hint"
  >
    0 is no pain, 10 is the worst pain you can imagine.
  </p>
  <input
    class="range-input"
    type="range"
    id="pain-score"
    name="pain-score"
    min="0"
    max="10"
    step="1"
    value="0"
    aria-describedby="pain-score-hint"
  />
</div>
```

## Field: switch

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [switch-button](https://lilydesignsystem.com/components/switch-button/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, setting. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/switch.html).

```html
<!-- A switch acts at once; inside a form that submits later, use checkbox instead. -->
<div class="field">
  <span
    class="label"
    id="reminders-label"
    >Text message reminders</span
  >
  <p
    class="hint"
    id="reminders-hint"
  >
    We text you the day before.
  </p>
  <button
    class="switch-button"
    type="button"
    role="switch"
    aria-checked="false"
    aria-labelledby="reminders-label"
    aria-describedby="reminders-hint"
  ></button>
</div>
```

## Field: text area

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-area-input](https://lilydesignsystem.com/components/text-area-input/), [hint](https://lilydesignsystem.com/components/hint/). Tags: form, text. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/textarea.html).

```html
<div class="field">
  <label
    class="label"
    for="symptoms"
    >Describe your symptoms</label
  >
  <p
    class="hint"
    id="symptoms-hint"
  >
    Include when they started and anything that makes them better or worse.
  </p>
  <textarea
    class="text-area-input"
    id="symptoms"
    name="symptoms"
    rows="5"
    aria-describedby="symptoms-hint"
  ></textarea>
</div>
```

## Field: with an error

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [hint](https://lilydesignsystem.com/components/hint/), [error-message](https://lilydesignsystem.com/components/error-message/). Tags: form, validation. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-error.html).

```html
<div
  class="field"
  data-invalid="true"
>
  <label
    class="label"
    for="email"
    >Email address</label
  >
  <p
    class="hint"
    id="email-hint"
  >
    We will only use this to send your receipt.
  </p>
  <p
    class="error-message"
    id="email-error"
  >
    Enter an email address in the correct format, like name@example.com
  </p>
  <input
    class="text-input"
    type="email"
    id="email"
    name="email"
    autocomplete="email"
    value="name.example.com"
    aria-invalid="true"
    aria-describedby="email-hint email-error"
    aria-errormessage="email-error"
  />
</div>
```

## Field: native validity

Uses [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [hint](https://lilydesignsystem.com/components/hint/), [error-message](https://lilydesignsystem.com/components/error-message/). Tags: form, validation. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/field/with-validity.html).

```html
<!-- The browser checks the pattern; a theme styles :user-invalid, which matches only after the user has edited and left
     the field. On submit, script shows the error message in the consumer's words and adds its id to aria-describedby:
     a hidden element named in aria-describedby is still read out, so it is linked only once it is shown. -->
<div
  class="field"
  data-required="true"
>
  <label
    class="label"
    for="postcode"
    >Postcode</label
  >
  <p
    class="hint"
    id="postcode-hint"
  >
    For example, LS1 4AP.
  </p>
  <p
    class="error-message"
    id="postcode-error"
    hidden
  >
    Enter a real postcode
  </p>
  <input
    class="text-input"
    type="text"
    id="postcode"
    name="postcode"
    autocomplete="postal-code"
    required
    pattern="[A-Za-z0-9 ]{5,8}"
    aria-describedby="postcode-hint"
  />
</div>
```

## Form: a complete form

Uses [form](https://lilydesignsystem.com/components/form/), [error-summary](https://lilydesignsystem.com/components/error-summary/), [field](https://lilydesignsystem.com/components/field/), [label](https://lilydesignsystem.com/components/label/), [text-input](https://lilydesignsystem.com/components/text-input/), [error-message](https://lilydesignsystem.com/components/error-message/), [radio-group](https://lilydesignsystem.com/components/radio-group/), [radio-input](https://lilydesignsystem.com/components/radio-input/), [button](https://lilydesignsystem.com/components/button/). Tags: form, validation. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/form/complete-form.html).

```html
<!-- On submit with errors: show the summary, link each item to its field, and move focus to the summary. -->
<form
  class="form"
  novalidate
  aria-labelledby="booking-title"
>
  <h2 id="booking-title">Book an appointment</h2>
  <div
    class="error-summary"
    role="alert"
    aria-labelledby="booking-errors"
    tabindex="-1"
  >
    <h2 id="booking-errors">There is a problem</h2>
    <ul>
      <li><a href="#booking-name">Enter your full name</a></li>
    </ul>
  </div>
  <div
    class="field"
    data-required="true"
    data-invalid="true"
  >
    <label
      class="label"
      for="booking-name"
      >Full name</label
    >
    <p
      class="error-message"
      id="booking-name-error"
    >
      Enter your full name
    </p>
    <input
      class="text-input"
      type="text"
      id="booking-name"
      name="name"
      autocomplete="name"
      required
      aria-invalid="true"
      aria-describedby="booking-name-error"
      aria-errormessage="booking-name-error"
    />
  </div>
  <fieldset
    class="radio-group"
    role="radiogroup"
    aria-labelledby="booking-time-legend"
  >
    <legend id="booking-time-legend">Preferred time</legend>
    <input
      class="radio-input"
      type="radio"
      id="booking-morning"
      name="time"
      value="morning"
    />
    <label
      class="label"
      for="booking-morning"
      >Morning</label
    >
    <input
      class="radio-input"
      type="radio"
      id="booking-afternoon"
      name="time"
      value="afternoon"
    />
    <label
      class="label"
      for="booking-afternoon"
      >Afternoon</label
    >
  </fieldset>
  <button
    class="button"
    type="submit"
  >
    Book appointment
  </button>
</form>
```

## Grid: without a style attribute

Uses [grid](https://lilydesignsystem.com/components/grid/), [flex-stack](https://lilydesignsystem.com/components/flex-stack/). Tags: layout, list, content-security-policy. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/grid/without-style-attribute.html).

```html
<!-- Grid and FlexStack with inlineStyle={false} write no style attribute, so the page runs under a Content Security
     Policy whose style-src has no 'unsafe-inline'. They write the class hook and the chosen layout as data-*, and the
     consumer's own stylesheet, served from 'self', lays them out. "cards" is the consumer's name for a layout that
     minColumnWidth alone cannot say: one column, two from 40rem of container width, never more than three. No
     !important: nothing inline is left to override. The same rules style the component's <div> and this semantic
     <ul>, which a screen reader announces with its item count; role="list" keeps WebKit doing so after list-style: none.

     :has(> .grid[data-columns="cards"]) { container-type: inline-size; }
     .grid[data-columns="cards"] { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; }
     @container (min-width: 40rem) { .grid[data-columns="cards"] { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
     @container (min-width: 64rem) { .grid[data-columns="cards"] { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
     .grid[data-gap="md"] { gap: var(--theme-space-md); }
     .flex-stack { display: flex; flex-direction: column; }
     .flex-stack[data-gap="sm"] { gap: var(--theme-space-sm); }

     In Svelte: <Grid inlineStyle={false} columns="cards" gap="md"> renders the same attributes on a <div>. -->
<ul
  class="grid"
  data-columns="cards"
  data-gap="md"
  role="list"
>
  <li
    class="flex-stack"
    data-direction="column"
    data-gap="sm"
  >
    <h3>Online booking</h3>
    <p>Now: patients book and change appointments online.</p>
  </li>
  <li
    class="flex-stack"
    data-direction="column"
    data-gap="sm"
  >
    <h3>Repeat prescriptions</h3>
    <p>Next: requests go straight to the practice pharmacist.</p>
  </li>
  <li
    class="flex-stack"
    data-direction="column"
    data-gap="sm"
  >
    <h3>Test results</h3>
    <p>Later: results shown with what they mean and what happens next.</p>
  </li>
</ul>
```

## Inline edit form: add in place, with a full editor beside it

Uses [inline-edit-form](https://lilydesignsystem.com/components/inline-edit-form/), [text-input](https://lilydesignsystem.com/components/text-input/), [button](https://lilydesignsystem.com/components/button/), [dialog](https://lilydesignsystem.com/components/dialog/). Tags: create, quick add, draft, focus return, dialog. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/inline-edit-form/inline-create.html).

```html
<!-- Inline creation (tasks.md P96-T16, from the Roadmaps tracker's "InlineCreateForm"). An "Add an item" button opens an
     inline-edit-form whose submit does not close it (closeOnSubmit false in Svelte): your code validates the title,
     shows its error (linked with aria-describedby only while shown), and clears the draft when the addition succeeds,
     so a fresh draft starts in the same field with focus kept there. A refused title stays as typed. "Add more details"
     opens your full editor in a modal dialog with the title so far; cancelling it returns focus to the inline field
     with the title as it was (the dialog's return focus is the field, not the button that opened it), and an addition
     from it clears the draft and returns focus to the field. Escape or Cancel closes the inline form and returns focus to
     "Add an item". The same flow adds an entry to a directory. Svelte: the /inline-create example. -->
<form
  class="inline-edit-form"
  aria-label="Add an item"
  tabindex="-1"
>
  <label for="new-item-title">Item title</label>
  <p id="new-item-title-error">The title must be 80 characters or fewer</p>
  <input
    class="text-input"
    type="text"
    id="new-item-title"
    autocomplete="off"
    aria-invalid="true"
    aria-describedby="new-item-title-error"
  />
  <button
    class="button"
    type="submit"
  >
    Add
  </button>
  <button
    class="button"
    type="button"
  >
    Add more details
  </button>
  <button
    class="button"
    type="button"
  >
    Cancel
  </button>
</form>
<dialog
  class="dialog"
  aria-label="New roadmap item"
  aria-modal="true"
>
  <h2>New roadmap item</h2>
  <form>
    <label for="new-item-editor-title">Title</label>
    <input
      class="text-input"
      type="text"
      id="new-item-editor-title"
      name="title"
    />
    <label for="new-item-editor-details">Details</label>
    <input
      class="text-input"
      type="text"
      id="new-item-editor-details"
      name="details"
    />
    <button
      class="button"
      type="submit"
    >
      Add item
    </button>
    <button
      class="button"
      type="button"
    >
      Cancel
    </button>
  </form>
</dialog>
```

## Line chart: step through the points on the table

Uses [line-chart](https://lilydesignsystem.com/components/line-chart/), [table](https://lilydesignsystem.com/components/table/). Tags: chart, keyboard, table. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/line-chart/points-on-the-table.html).

```html
<!-- The graphic is role="img" with nothing focusable in it; the data table beside it is where a keyboard user steps
     through the points (decision beside the chart pattern in AGENTS/components.md). The rows take a roving tab stop:
     the row in the tab order has tabindex="0" and the rest tabindex="-1". The consumer's script moves it: Up and Down
     a row, Home and End to the first and last, focusing the new row; when a row has focus it sets data-active="true" on
     the point with the same index, and clears it on blur, so the consumer's CSS can ring that point. A screen reader
     keeps reading mode and its own table commands. Working example: /chart-points in the SvelteKit app. -->
<figure class="line-chart">
  <div
    class="line-chart-graphic"
    role="img"
    aria-label="Resting heart rate over 3 days, from 61 to 64 beats per minute; the table below has each day"
  >
    <svg
      viewBox="0 0 120 60"
      aria-hidden="true"
    >
      <polyline
        points="20,30 60,42 100,22"
        fill="none"
        stroke="currentColor"
      />
      <circle
        class="line-chart-point"
        cx="20"
        cy="30"
        r="4"
      />
      <circle
        class="line-chart-point"
        cx="60"
        cy="42"
        r="4"
      />
      <circle
        class="line-chart-point"
        cx="100"
        cy="22"
        r="4"
      />
    </svg>
  </div>
  <div class="line-chart-data-table">
    <table class="table">
      <caption>
        Resting heart rate, beats per minute
      </caption>
      <thead>
        <tr>
          <th scope="col">Day</th>
          <th scope="col">Beats per minute</th>
        </tr>
      </thead>
      <tbody>
        <tr tabindex="0">
          <th scope="row"><time datetime="2026-12-07">Monday 7 December</time></th>
          <td>64</td>
        </tr>
        <tr tabindex="-1">
          <th scope="row"><time datetime="2026-12-08">Tuesday 8 December</time></th>
          <td>61</td>
        </tr>
        <tr tabindex="-1">
          <th scope="row"><time datetime="2026-12-09">Wednesday 9 December</time></th>
          <td>66</td>
        </tr>
      </tbody>
    </table>
  </div>
</figure>
```

## QR code image: pair a device with a code

Uses [qr-code-image](https://lilydesignsystem.com/components/qr-code-image/), [timer](https://lilydesignsystem.com/components/timer/), [collection-list](https://lilydesignsystem.com/components/collection-list/), [collection-list-item](https://lilydesignsystem.com/components/collection-list-item/), [button](https://lilydesignsystem.com/components/button/), [screen-reader-span](https://lilydesignsystem.com/components/screen-reader-span/). Tags: pairing, device, sign-in, qr-code, expiry. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/qr-code-image/pairing-code.html).

```html
<!-- Pair a new device (tasks.md P82-T7, from spec/lessons/cresoedit). The QR code and the same code as text sit side by
     side, so a person who cannot scan types it; the image's name carries the code too. The expiry is said in words, and
     the countdown is a role="timer", which is not live: a screen reader reads it when asked, never every second. When
     the code expires, a polite status line says so once and offers a new one. Each paired device has its own Revoke,
     named with the device, and a revoke is said once. The QR drawing is the consumer's (any QR library's SVG). The
     catalog's device-record-list is a patient's medical devices, so it is not used for signed-in devices. -->
<div
  class="qr-code-image"
  role="img"
  aria-label="QR code for the pairing code 4821 7390"
>
  <svg
    viewBox="0 0 21 21"
    aria-hidden="true"
  ></svg>
</div>
<p>Or type this code on the new device: <strong>4821 7390</strong></p>
<p>
  This code works for 10 minutes. Time left:
  <time
    class="timer"
    role="timer"
    aria-label="Time left"
    datetime="PT9M42S"
    >9:42</time
  >
</p>
<p role="status"></p>

<h2 id="paired-devices">Paired devices</h2>
<ul
  class="collection-list"
  aria-labelledby="paired-devices"
>
  <li class="collection-list-item">
    <h3 class="collection-list-item-heading">Pixel 8</h3>
    <p class="collection-list-item-meta">Paired 2 December 2026</p>
    <button
      class="button"
      type="button"
    >
      Revoke<span class="screen-reader-span"> Pixel 8</span>
    </button>
  </li>
  <li class="collection-list-item">
    <h3 class="collection-list-item-heading">Kitchen tablet</h3>
    <p class="collection-list-item-meta">Paired 9 November 2026</p>
    <button
      class="button"
      type="button"
    >
      Revoke<span class="screen-reader-span"> Kitchen tablet</span>
    </button>
  </li>
</ul>
```

## Radio group: a follow-up question shown for one answer

Uses [radio-group](https://lilydesignsystem.com/components/radio-group/), [radio-input](https://lilydesignsystem.com/components/radio-input/), [label](https://lilydesignsystem.com/components/label/), [field](https://lilydesignsystem.com/components/field/), [hint](https://lilydesignsystem.com/components/hint/), [text-input](https://lilydesignsystem.com/components/text-input/). Tags: form, choice, conditional. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/conditional-question.html).

```html
<!-- A conditional question: the follow-up is asked only when "Yes" is chosen. It sits straight after the "Yes" label, inside the
     group, so it is read and tabbed to next. Toggle it with the hidden attribute, never by removing the radio group's own
     controls. Keep it to one simple question (GOV.UK's research: complicated reveals confused testers); a second question with
     its own reveal belongs on its own page. When the answer changes back to "No" or "Not sure", the follow-up is hidden: leave
     its answer out when you save, so a hidden answer is never sent. Offer "Not sure" where a person may not know. -->
<fieldset
  class="radio-group"
  role="radiogroup"
  aria-labelledby="anticoagulant-legend"
>
  <legend id="anticoagulant-legend">Do you take medicine to thin your blood?</legend>
  <input
    class="radio-input"
    type="radio"
    id="anticoagulant-yes"
    name="anticoagulant"
    value="yes"
    checked
  />
  <label
    class="label"
    for="anticoagulant-yes"
    >Yes</label
  >
  <div class="field">
    <label
      class="label"
      for="anticoagulant-name"
      >Which medicine?</label
    >
    <p
      class="hint"
      id="anticoagulant-name-hint"
    >
      For example, warfarin or apixaban
    </p>
    <input
      class="text-input"
      type="text"
      id="anticoagulant-name"
      name="anticoagulant-name"
      aria-describedby="anticoagulant-name-hint"
    />
  </div>
  <input
    class="radio-input"
    type="radio"
    id="anticoagulant-no"
    name="anticoagulant"
    value="no"
  />
  <label
    class="label"
    for="anticoagulant-no"
    >No</label
  >
  <input
    class="radio-input"
    type="radio"
    id="anticoagulant-not-sure"
    name="anticoagulant"
    value="not-sure"
  />
  <label
    class="label"
    for="anticoagulant-not-sure"
    >Not sure</label
  >
</fieldset>
```

## Radio group: one choice

Uses [radio-group](https://lilydesignsystem.com/components/radio-group/), [radio-input](https://lilydesignsystem.com/components/radio-input/), [label](https://lilydesignsystem.com/components/label/). Tags: form, choice. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/radio-group/one-choice.html).

```html
<fieldset
  class="radio-group"
  role="radiogroup"
  aria-labelledby="visit-legend"
>
  <legend id="visit-legend">How would you like your appointment?</legend>
  <input
    class="radio-input"
    type="radio"
    id="visit-in-person"
    name="visit"
    value="in-person"
  />
  <label
    class="label"
    for="visit-in-person"
    >In person</label
  >
  <input
    class="radio-input"
    type="radio"
    id="visit-phone"
    name="visit"
    value="phone"
  />
  <label
    class="label"
    for="visit-phone"
    >By phone</label
  >
  <input
    class="radio-input"
    type="radio"
    id="visit-video"
    name="visit"
    value="video"
  />
  <label
    class="label"
    for="visit-video"
    >By video</label
  >
</fieldset>
```

## Skip link: to the main content

Uses [skip-link](https://lilydesignsystem.com/components/skip-link/). Tags: navigation, keyboard, bypass-blocks. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/skip-link/to-main-content.html).

```html
<!-- The first thing in <body>, so it is the first Tab stop (WCAG 2.4.1). A plain link to the main region's id: it works
     with no script, before any script has loaded, and in a page whose script failed. <main> has tabindex="-1" so the
     browser moves focus there, not just the scroll position, and the next Tab continues from the main content. The
     themes keep the link off screen until it is focused, then show it at the inline start (the right in right-to-left),
     with the usual focus ring, which forced colours draw in the system's Highlight colour. The link's text is visible
     text in the page's language, not an aria-label. -->
<a
  class="skip-link"
  href="#main-content"
  >Skip to main content</a
>
<header>
  <a href="/">Example Organisation</a>
</header>
<main
  id="main-content"
  tabindex="-1"
>
  <h1>Page title</h1>
</main>
```

## Sortable list: drag as well as the buttons

Uses [sortable-list](https://lilydesignsystem.com/components/sortable-list/), [sortable-list-item](https://lilydesignsystem.com/components/sortable-list-item/). Tags: sortable, drag, pointer, keyboard. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/sortable-list/drag.html).

```html
<!-- Dragging is an extra, never the only way to move an item (WCAG 2.5.7): the move buttons stay on every item, keep
     focus and work from the keyboard, and the polite status line below says where an item went, once per move, as it
     does for a button press. The handle is for a pointer only, so it is aria-hidden and not focusable; give it a target
     of at least 24 by 24 CSS pixels (WCAG 2.5.8).

     The consumer's script, with Pointer Events (one code path for mouse, pen and touch):
       pointerdown on a handle: note the item and its index, call handle.setPointerCapture(event.pointerId), and set
         data-dragging="true" on the item for the consumer's CSS.
       pointermove: move the item with a transform by the pointer's offset, and work out the target index from the
         other items' midpoints (getBoundingClientRect, read again on every move, since the list may have scrolled).
       pointerup: move the li to the target index, the same way the buttons do (in HTML, Web Components, Nunjucks and
         Alpine the list's "move" event fires; in a framework, reorder the list), clear the transform and
         data-dragging, and announce the new place once.
       pointercancel, or Escape while dragging: put the item back where it started and announce nothing.

     Limits to handle in the consumer's code and CSS:
       Stacking contexts: a dragged item with a transform can pass under a later sibling or an ancestor with its own
         z-index, transform or opacity; give the dragged item position: relative and a z-index above its list, and keep
         the list itself out of a clipping ancestor (overflow: hidden) while dragging.
       Touch: set touch-action: none on the handle only, never on the whole item or list, so a swipe elsewhere still
         scrolls the page; a long press on the handle can open the platform's text selection or context menu, so
         prevent the contextmenu event on the handle and set user-select: none on it.
       A scrolling ancestor: pointer capture does not scroll. Near the top or bottom edge of the scroll container,
         scroll it a little on each pointermove (scrollBy), and recompute the target index after it scrolls.
       Reduced motion: under prefers-reduced-motion: reduce, move the item without an animated settle.

     Example: /sortable-priorities in the SvelteKit app has the buttons and status; this recipe adds the handle. -->
<ol
  class="sortable-list"
  aria-label="Your priorities, most important first"
>
  <li class="sortable-list-item">
    <span
      class="sortable-list-item-handle"
      aria-hidden="true"
    ></span>
    Sleep
    <button
      type="button"
      class="sortable-list-item-up"
      aria-label="Move Sleep up"
    >
      Up
    </button>
    <button
      type="button"
      class="sortable-list-item-down"
      aria-label="Move Sleep down"
    >
      Down
    </button>
  </li>
  <li class="sortable-list-item">
    <span
      class="sortable-list-item-handle"
      aria-hidden="true"
    ></span>
    Walking
    <button
      type="button"
      class="sortable-list-item-up"
      aria-label="Move Walking up"
    >
      Up
    </button>
    <button
      type="button"
      class="sortable-list-item-down"
      aria-label="Move Walking down"
    >
      Down
    </button>
  </li>
  <li class="sortable-list-item">
    <span
      class="sortable-list-item-handle"
      aria-hidden="true"
    ></span>
    Medication on time
    <button
      type="button"
      class="sortable-list-item-up"
      aria-label="Move Medication on time up"
    >
      Up
    </button>
    <button
      type="button"
      class="sortable-list-item-down"
      aria-label="Move Medication on time down"
    >
      Down
    </button>
  </li>
</ol>
<p
  class="sortable-list-status"
  role="status"
  aria-live="polite"
></p>
```

## Tag input: controlled, with rename, removal and tags in use

Uses [tag-input-div](https://lilydesignsystem.com/components/tag-input-div/), [tag-group](https://lilydesignsystem.com/components/tag-group/), [tag](https://lilydesignsystem.com/components/tag/), [inline-edit-form](https://lilydesignsystem.com/components/inline-edit-form/), [text-input](https://lilydesignsystem.com/components/text-input/), [button](https://lilydesignsystem.com/components/button/). Tags: tags, draft, rename, rejection, focus. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tag-input-div/controlled-tags.html).

```html
<!-- A controlled tag input (tasks.md P96-T16, from the Roadmaps tracker's "Tag input"). The committed tags (a tag-group)
     are kept apart from the draft (the tag-input-div's field). Each change is a request your code accepts or refuses:
     you decide the separators, duplicates, lengths and translations. A refused tag stays in the field as typed (in
     Svelte, onadd returns false), with your error linked. Rename opens an inline-edit-form on the tag: a refused name
     stays with its error and focus in the field; Cancel or Escape puts the old name back and focus on that tag's Rename
     button. Removing a tag moves focus to the next tag's Remove button, else the previous one, else the field. Tags
     already in use are buttons under the field; a long one wraps inside its button. Svelte: the /tag-editor example. -->
<div
  class="tag-group"
  role="group"
  aria-label="Current tags"
>
  <ul>
    <li>
      <span class="tag">Cardiology</span>
      <button
        class="button"
        type="button"
      >
        Rename Cardiology
      </button>
      <button
        class="button"
        type="button"
      >
        Remove Cardiology
      </button>
    </li>
    <li>
      <form
        class="inline-edit-form"
        aria-label="New name for Pharmacy"
        tabindex="-1"
      >
        <label for="rename-pharmacy">New name for Pharmacy</label>
        <p id="rename-pharmacy-error">Maternity is already a tag</p>
        <input
          class="text-input"
          type="text"
          id="rename-pharmacy"
          value="Maternity"
          aria-invalid="true"
          aria-describedby="rename-pharmacy-error"
        />
        <button
          class="button"
          type="submit"
        >
          Save
        </button>
        <button
          class="button"
          type="button"
        >
          Cancel
        </button>
      </form>
    </li>
  </ul>
</div>
<label
  id="add-tag-label"
  for="add-tag"
  >Add a tag</label
>
<div
  class="tag-input-div"
  role="group"
  aria-labelledby="add-tag-label"
>
  <input
    class="tag-input-div-field"
    type="text"
    id="add-tag"
    autocomplete="off"
  />
</div>
<ul aria-label="Tags in use">
  <li>
    <button
      class="button"
      type="button"
    >
      Add Digital front door
    </button>
  </li>
</ul>
<p role="status">Removed Cardiology.</p>
```

## Text area: an outline editor whose caller decides

Uses [text-area-input](https://lilydesignsystem.com/components/text-area-input/), [button](https://lilydesignsystem.com/components/button/). Tags: outline, hierarchy, indent, move, undo, trial. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/text-area-input/outline-editor.html).

```html
<!-- An outline editor trial (tasks.md P96-T16, from the Roadmaps tracker's "OutlineEditor"). Rows are yours: a stable
     id, a depth and text; render them as nested native lists so the hierarchy is heard. Every press and keystroke is a
     request your code accepts (by changing the rows) or refuses with a reason: no line above to indent under, a depth
     limit, already at the top or the end, the only line. A refused button stays focusable with aria-disabled="true";
     pressing it says the reason in the status line, and focus stays. Move a line with the lines under it. After an
     accepted move, follow the row by its id: put focus on the same button of the same row, wherever it now is. After a
     removal, focus the line now in its place and offer Undo, which puts the branch back and focuses it. Keep each
     line's field while it stays at its level, so typing never moves the caret; let it grow with its text
     (field-sizing: content). Your application owns the depth limit, the valid relationships and how the outline is
     saved. Svelte: the /outline-editor example, in English and Welsh. -->
<div
  role="group"
  aria-label="Details"
>
  <ul>
    <li data-row-id="d1">
      <label for="detail-d1">Detail 1, level 1</label>
      <textarea
        class="text-area-input"
        id="detail-d1"
        rows="1"
      >
Pharmacies receive prescriptions electronically</textarea
      >
      <div>
        <button
          class="button"
          type="button"
          aria-disabled="true"
        >
          Indent detail 1
        </button>
        <button
          class="button"
          type="button"
          aria-disabled="true"
        >
          Outdent detail 1
        </button>
        <button
          class="button"
          type="button"
        >
          Move detail 1 down
        </button>
        <button
          class="button"
          type="button"
        >
          Remove detail 1
        </button>
      </div>
      <ul>
        <li data-row-id="d2">
          <label for="detail-d2">Detail 2, level 2</label>
          <textarea
            class="text-area-input"
            id="detail-d2"
            rows="1"
          >
From GP practices</textarea
          >
          <div>
            <button
              class="button"
              type="button"
            >
              Outdent detail 2
            </button>
            <button
              class="button"
              type="button"
            >
              Remove detail 2
            </button>
          </div>
        </li>
      </ul>
    </li>
  </ul>
  <p role="status">This detail cannot be indented: there is no detail above it at its level to go under.</p>
</div>
```

## Tool call: ask before acting

Uses [tool-call](https://lilydesignsystem.com/components/tool-call/), [tool-call-name](https://lilydesignsystem.com/components/tool-call-name/), [tool-call-status](https://lilydesignsystem.com/components/tool-call-status/), [tool-call-input](https://lilydesignsystem.com/components/tool-call-input/), [button-group](https://lilydesignsystem.com/components/button-group/), [button](https://lilydesignsystem.com/components/button/). Tags: ai, agent, permission, confirmation. [Source](https://github.com/LilyDesignSystem/lily-design-system/blob/main/recipes/tool-call/permission-request.html).

```html
<!-- An agent asks before it acts (tasks.md P82-T4, from spec/lessons/cresoedit). The question names the action and its
     target in the consumer's words ("Delete 3 files in the Drafts folder?"), never a bare "Allow this tool?", and the
     input lists exactly what would change. Allow and Deny are real buttons in a group named by the question.
     - When the request appears, move focus to the group (tabindex="-1"), so a keyboard or screen-reader user is at it.
     - When it is answered, remove the buttons, move focus to the summary, and write the outcome once into the polite
       status line after the record. The status word in the summary changes too.
     - A request that times out is denied, never approved: the outcome says nothing was done. -->
<details
  class="tool-call"
  data-status="pending"
  open
>
  <summary class="tool-call-summary">
    <span class="tool-call-name">delete_files</span>
    <span
      class="tool-call-status"
      data-status="pending"
      >Waiting for you</span
    >
  </summary>
  <div class="tool-call-content">
    <div
      class="tool-call-input"
      role="group"
      aria-label="Files"
    >
      <ul>
        <li>drafts/budget-2025-old.txt</li>
        <li>drafts/notes-copy.txt</li>
        <li>drafts/untitled-3.txt</li>
      </ul>
    </div>
    <p id="permission-question">Delete 3 files in the Drafts folder?</p>
    <div
      class="button-group"
      role="group"
      aria-labelledby="permission-question"
      tabindex="-1"
    >
      <button
        class="button"
        type="button"
      >
        Allow
      </button>
      <button
        class="button"
        type="button"
      >
        Deny
      </button>
    </div>
  </div>
</details>
<p role="status"></p>
```
