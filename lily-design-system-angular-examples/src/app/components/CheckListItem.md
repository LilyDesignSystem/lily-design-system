# CheckListItem

one check list item component with a checkbox

This is the Angular headless implementation. See `components/check-list-item/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

Attribute selector on the native `<li>` — matches Angular Material's idiom
for list/table sub-elements, so there is no wrapper element between this
`<li>` and its parent (a wrapper broke a required parent-child
content-model relationship for assistive technology).

```html
<li lily-check-list-item></li>
```

## Inputs

| Input         | Type    | Default | Description                                                                      |
| ------------- | ------- | ------- | -------------------------------------------------------------------------------- |
| `className`   | string  | `""`    | Added to the host's class list after `check-list-item`                           |
| `checked`     | boolean | false   | Whether the checkbox is checked; two-way, `[(checked)]` (tasks.md P96-T43)       |
| `disabled`    | boolean | false   | Whether the checkbox is disabled                                                 |
| `name`        | string  | —       | The checkbox's form field name                                                   |
| `value`       | string  | —       | The checkbox's form value, sent when ticked                                      |
| `description` | string  | —       | Text after the label, outside it, linked to the checkbox with `aria-describedby` |

```html
<li
  lily-check-list-item
  [(checked)]="done"
  name="roadmap"
  value="rm-102"
  description="Owned by the heart team"
>
  Cardiac care
</li>
```

## Files

- `CheckListItem.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `CheckListItem.spec.ts` — vitest + TestBed render test
