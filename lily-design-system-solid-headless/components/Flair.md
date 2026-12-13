# Flair

A small inline element used to add visual emphasis, categorization, or status labeling to elements within an interface. Commonly used as tags, badges, or labels in forums, social platforms, or dashboards to indicate user roles, content types, statuses, or categories (e.g., "Moderator", "Urgent", "New").

## Props

- `class` — string, optional. CSS class name.
- `label` — string, default undefined. Accessible label; omit for decorative flair, provide for meaningful flair.
- `children` — JSX.Element, required. Flair content text.
- `...restProps` — additional HTML attributes spread onto the span.

## Usage

```tsx
<Flair>New</Flair>
```

```tsx
<Flair label="Status: new">New</Flair>
```

## Keyboard

- None — this is a passive inline display element

## Accessibility

- aria-hidden="true" applied when no label is provided, marking the flair as decorative
- aria-label applied when label is provided, giving the flair an accessible name

## Internationalization

- All text content comes through the children prop and label prop; no hardcoded strings
