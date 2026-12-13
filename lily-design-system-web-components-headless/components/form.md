# Form

A native `<form>` for collecting and submitting user data. Submission's default is prevented so the consumer handles it without a page navigation; the still-dispatched, bubbling "submit" event is the framework ports' onsubmit callback's equivalent. Reset is left fully native — no interception — matching the framework ports' onreset pass-through.

- Element: `<lily-form>`

## Usage

From the Storybook story, `components/form.stories.ts`.

```html
<lily-form label="Contact"
  ><input
    name="email"
    placeholder="you@example.com"
  /><button type="submit">Submit</button></lily-form
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `...rest` — spread onto the `<form>`.

## References

- `components/form/index.md` (canonical contract)
- MDN `<form>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form
- WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
