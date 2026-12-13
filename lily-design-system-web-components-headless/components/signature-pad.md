# SignaturePad

A signature, given by drawing or by typing a name, with the consumer's attestation and its outcome (spec/lessons/zoblocks item 6, tasks.md P31-T5). A named group, not role="application", so a screen reader keeps its own keys. The drawing surface is a native `<canvas class="signature-pad-canvas">` inside; no drawing logic is implemented here (the consumer's, per the headless behaviour-boundary rule), and no hashing.

- Element: `<lily-signature-pad>`

## Usage

From the Storybook story, `components/signature-pad.stories.ts`.

```html
<lily-signature-pad
  label="Sign to accept the terms"
  width="400"
  height="150"
></lily-signature-pad>
```

## Attributes

- `label` — REQUIRED. The group's accessible name.
- `attestation` — what the signer confirms, in the consumer's words; shown first, and the group's description.
- `typed-name-label` — adds a labelled typed-name field, so a signature can be given by keyboard alone (WCAG 2.1.1).
- `name` — the typed-name field's form name.
- `outcome` — signed, declined, unable, verbal, on-paper, pending or revoked; rendered as data-outcome.
- `outcome-label` — the outcome in the consumer's words; required with outcome (a notice, never an empty line).

## References

- `components/signature-pad/index.md` (canonical contract)
