# Fieldset

Groups related form elements using the native `<fieldset>` and `<legend>` HTML elements. Provides both visual grouping and semantic association that screen readers announce when users navigate into the group. The disabled prop disables all child form controls at once, useful for conditionally editable form sections.

## Props

- `class` — string, optional. CSS class name.
- `legend` — string, required. Text for the `<legend>` element describing the group.
- `disabled` — boolean, default false. Whether all controls in the fieldset are disabled.
- `children` — JSX.Element, required. Grouped form controls.
- `...restProps` — additional HTML attributes spread onto the `<fieldset>` element.

## Usage

```tsx
<Fieldset legend="Contact info">
  <label>
    Email <input type="email" />
  </label>
</Fieldset>
```

```tsx
<Fieldset legend="Contact info">
  <label>
    Email <input type="email" />
  </label>
  <label>
    Phone <input type="tel" />
  </label>
</Fieldset>
```

```tsx
<Fieldset
  legend="Shipping address"
  disabled={usesBillingAddress}
>
  <label>
    Street <input type="text" />
  </label>
  <label>
    City <input type="text" />
  </label>
</Fieldset>
```

## Keyboard

- None — passive container; keyboard interactions from consumer-provided child controls

## Accessibility

- Native `<fieldset>` and `<legend>` provide built-in group semantics and labeling
- No custom ARIA attributes required
- disabled attribute natively disables all descendant form controls

## Internationalization

- The legend prop accepts any string; consumers provide localized text

## References

- HTML Specification fieldset: https://html.spec.whatwg.org/multipage/form-elements.html#the-fieldset-element
