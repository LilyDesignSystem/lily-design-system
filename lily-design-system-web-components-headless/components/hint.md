# Hint

A `<p>` for hint/guidance text associated with a form field, as Svelte renders it. The consumer links it to the field via `aria-describedby` pointing at this component's `id`.

- Element: `<lily-hint>`

## Usage

From the Storybook story, `components/hint.stories.ts`.

```html
<lily-hint id="nhs-number-hint"
  >This is a 10-digit number, like 485 777 3456. You can find it on any letter the NHS has sent
  you.</lily-hint
>
```

## Attributes

- `id` — optional. Element id; the target of the associated field's aria-describedby.
- `...rest` — spread onto the `<p>`.

## References

- `components/hint/index.md` (canonical contract)
- WAI Forms Tutorial - Instructions: https://www.w3.org/WAI/tutorials/forms/instructions/
