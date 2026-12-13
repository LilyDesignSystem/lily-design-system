# Panel

A headless labeled container for grouping related content, controls, or settings. It renders a `<div role="group">` named by its label, so assistive technology announces the group without adding a landmark for every panel on the page. Commonly used in dashboards, settings pages, sidebars, and multi-section layouts.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the group via aria-label.
- `children` — JSX.Element, required. The panel content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<Panel label="Settings">{children}</Panel>
```

```tsx
<Panel label="Settings">
  <p>Adjust your preferences below.</p>
</Panel>
```

```tsx
<Panel label="Account information">
  <p>Name, email, and profile details.</p>
</Panel>
<Panel label="Notification preferences">
  <p>Choose how you want to be notified.</p>
</Panel>
```

## Keyboard

- None — this is a passive container.

## Accessibility

- `<div role="group" aria-label="...">` names the panel as a group
- Not a landmark: pass role="region" for a panel that is a major part of the page
- The aria-label value should be concise and descriptive of the panel content

## Internationalization

- The label prop is the only text; consumer provides all content through children
- No hardcoded user-facing strings

## References

- WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group
