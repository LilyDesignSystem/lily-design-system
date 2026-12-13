# RecordProvenanceView

`<lily-record-provenance-view>`: who recorded a record, where it came from, when, and whether it is signed or sent, in the consumer's words (tasks.md P29-T9). Renders a light-DOM `<span class="record-provenance-view">`.

- Element: `<lily-record-provenance-view>`

## Usage

From the Storybook story, `components/record-provenance-view.stories.ts`.

```html
<lily-record-provenance-view
  label="Record provenance"
  sync="current"
  sync-label="Up to date"
  author-label="Recorded by Dr Amara Okafor"
  recorded="2026-12-01T10:30"
  recorded-label="1 December 2026, 10:30"
></lily-record-provenance-view>
```

## Attributes

label, attestation, attestation-label, sync, sync-label, source, source-label, author-label, observed, observed-label, recorded, recorded-label, version-label. attestation, sync and source are data-* attributes; the *-label ones are the words.
