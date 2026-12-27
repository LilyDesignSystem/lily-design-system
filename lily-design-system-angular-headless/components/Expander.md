# Expander

a control that expands to reveal more content

This is the Angular headless implementation. See `components/expander/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-expander
  label="More"
  [(expanded)]="expanded"
  >...</lily-expander
>
```

## Files

- `Expander.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Expander.spec.ts` — vitest + TestBed render test

## Trigger, actions and region

```html
<lily-expander
  label="Opening date"
  [region]="false"
>
  <ng-template #trigger>Opening date: 1 May</ng-template>
  <ng-template #actions><button type="button">Clear</button></ng-template>
  <fieldset>
    <legend>Opening date</legend>
    ...
  </fieldset>
</lily-expander>
```

- `trigger`: the button's content in place of the label (a summary, a count, a decorative chevron). Phrasing content only, no controls; its text is the button's name.
- `actions`: controls beside the button, never inside it, in `.expander-actions`, between the button and the content.
- `region`: `true` by default. Turn it off when the content names itself, such as a fieldset with a legend, so the name is not announced twice.
- Here `trigger` and `actions` are `<ng-template #trigger>` and `<ng-template #actions>`.
