# Collapsible

A headless collapsible disclosure component built on native HTML `<details>` and `<summary>` elements. Users click the summary text to expand or collapse the content section. The open prop is bindable, enabling parent components to programmatically control or observe the expanded/collapsed state. Commonly used for FAQ sections, advanced settings, and progressive disclosure patterns.

## Props

- `class` — string, optional. CSS class name.
- `summary` — string, required. The clickable summary text shown as the toggle trigger.
- `open` — boolean, default false. Whether the content is expanded; bindable for two-way control.
- `children` — JSX.Element, required. The collapsible content revealed when expanded.
- `...restProps` — additional HTML attributes spread onto the `<details>`.

## Usage

```tsx
<Collapsible summary="More info">Content here</Collapsible>
```

```tsx
<Collapsible
  summary="Advanced settings"
  open={showAdvanced}
  onChange={setShowAdvanced}
>
  <p>Advanced configuration options here.</p>
</Collapsible>
```

## Keyboard

- Enter: Toggle the disclosure open/closed (handled natively by `<summary>`)
- Space: Toggle the disclosure open/closed (handled natively by `<summary>`)

## Accessibility

- Native `<details>`/`<summary>` elements provide built-in expanded/collapsed state announcements
- No custom ARIA attributes needed; the browser handles all screen reader semantics

## Internationalization

- The summary prop provides the toggle label; no hardcoded strings
- All content is provided through the children prop

## References

- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
