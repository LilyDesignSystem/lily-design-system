# InfoState

A headless composition for empty, info, error, and success state messages. Renders a `<section role="status">` with optional illustration, a title `<h2>`, optional description `<p>`, and an optional action area. The `level` prop is exposed via data-level for consumer styling. Consumers may alternatively supply `children` for fully custom content.

## Props

- `class` — string, optional. CSS class name.
- `level` — "info" | "empty" | "error" | "success", default "info".
- `title` — string, required. Heading text.
- `description` — string, optional. Body text.
- `label` — string, optional. aria-label override (defaults to title).
- `illustration` — JSX.Element, optional. Visual element above title.
- `action` — JSX.Element, optional. Action area below description.
- `children` — JSX.Element, optional. Custom content (replaces title/description/action).
- `...restProps` — additional HTML attributes spread onto the `<section>`.

## Usage

```tsx
<InfoState
  level="empty"
  title="No results"
  description="Try a different search."
/>
```

```tsx
<InfoState
  level="empty"
  title="Your inbox is empty"
  description="When you get a message it will show up here."
  illustration={<EmptyIllustration />}
  action={<button onClick={refresh}>Refresh</button>}
/>
```

```tsx
<InfoState
  level="error"
  title="Something went wrong"
>
  <p>Custom content goes here.</p>
</InfoState>
```

## Keyboard

- None — display container.

## Accessibility

- role="status" announces the state to assistive technologies politely
- aria-label defaults to title; override via label prop
- data-level exposed for consumer styling

## Internationalization

- title, description, and label all consumer-supplied strings

## References

- WAI-ARIA role="status": https://www.w3.org/WAI/ARIA/apg/patterns/alert/
