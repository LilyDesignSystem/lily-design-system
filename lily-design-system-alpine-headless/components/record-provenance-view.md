# RecordProvenanceView

Who recorded a record, where it came from and whether it is signed, in the consumer's words.

- HTML tag: `<span>`
- CSS class: `record-provenance-view`

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="record-provenance-view"
  data-attestation="pending"
  data-source="device"
  ><span class="record-provenance-view-attestation">Awaiting signature</span>
  <span class="record-provenance-view-source">From a blood pressure monitor</span>
  <span class="record-provenance-view-author">Dr A Patel</span>
  <time
    class="record-provenance-view-recorded"
    datetime="2026-11-03T09:00"
    >Recorded 09:00</time
  ></span
>
```

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
