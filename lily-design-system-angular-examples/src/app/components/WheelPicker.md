# WheelPicker

A single-select listbox, vertical by default, where the selection follows the cursor, for choosing one of a short list by scrolling, typing or clicking.

Full documentation: [components/wheel-picker/index.md](../../../../components/wheel-picker/index.md).

- Inputs: `label` (required), `options` (required), `value` (two-way `model`), `loop`, `pageSize`, `disabled`, `orientation`, `name`, `form`, `className`.
- No rest-props spread (Angular cannot spread onto an inner element).

Use `[form]="formId"` to associate the named control with an external form. When that ID changes, only the new form resets the control to its initial state.

## Usage

```html
<lily-wheel-picker
  label="Month"
  name="month"
  [options]="months"
  [(value)]="month"
/>
```

The keyboard model is `wheel-picker.ts`, a copy of `shared/wheel-picker.ts`.
