# AllergyRecordList

A list of a patient's allergies and intolerances, whose status is never blank.

- HTML tag: `<ul>`
- CSS class: `allergy-record-list`

## Markup

The markup to copy, as the package ships it.

```html
<ul
  class="allergy-record-list"
  data-status="known"
  aria-label="Known allergies"
>
  <li
    class="allergy-record-list-item"
    data-severity="severe"
    data-criticality="high"
    data-clinical-status="active"
    data-verification-status="confirmed"
  >
    <span class="allergy-record-list-item-substance">Penicillin</span>
    <span class="allergy-record-list-item-reaction">Anaphylaxis</span>
    <span class="allergy-record-list-item-severity">Severe</span>
    <span class="allergy-record-list-item-criticality">High risk</span>
    <span class="allergy-record-list-item-clinical-status">Active</span>
    <span class="allergy-record-list-item-verification-status">Confirmed</span>
    <span class="allergy-record-list-item-type">Allergy</span>
    <span class="allergy-record-list-item-category">Medication</span>
    <time
      class="allergy-record-list-item-updated"
      datetime="2026-11-03"
      >Updated 3 Nov 2026</time
    >
  </li>
</ul>
```

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
