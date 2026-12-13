# CallToAction

A prominent prompt encouraging user action.

- HTML tag: `<a>` when it navigates, else `<button type="button">`
- CSS class: `call-to-action`

## Usage

```html
<a
  class="call-to-action"
  href="/signup"
  >Sign up now</a
>
<button
  class="call-to-action"
  type="button"
>
  Start
</button>
```

## Markup

The markup to copy, as the package ships it.

```html
<a
  class="call-to-action"
  href=""
>
  <!-- Consumer provides content -->
</a>
```

## Keyboard

Tab focuses it; Enter activates (and Space, on the button)

## Accessibility

native link or button; aria-label only when the text is not enough
