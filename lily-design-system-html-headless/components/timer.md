# Timer

A countdown or elapsed time display.

- HTML tag: `<time>`
- CSS class: `timer`

## Usage

```html
<time
  class="timer"
  role="timer"
  aria-label="Example"
>
  ...
</time>
```

## Markup

The markup to copy, as the package ships it.

```html
<time
  class="timer"
  role="timer"
  aria-label=""
>
  <!-- Consumer provides content -->
</time>

<!-- Not a live region: role="timer" is aria-live="off" by default, because a value that changes every second would flood
     a screen reader. Announce milestones ("one minute left") in a separate role="status" region. -->
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name; role="timer", not live
