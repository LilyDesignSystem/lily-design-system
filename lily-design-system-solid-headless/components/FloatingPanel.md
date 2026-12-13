# FloatingPanel

A floating panel container that overlays page content, typically used for tooltips, popovers, dropdown menus, or contextual UI. It renders conditionally based on an open prop, fully removing itself from the DOM when closed. Consumers are responsible for positioning the panel relative to a trigger element using their own CSS.

## Props

- `class` — string, optional. CSS class name.
- `open` — boolean, default false. Whether the panel is visible.
- `label` — string, required. Accessible name for the panel region via aria-label.
- `children` — JSX.Element, required. Panel content to render inside.
- `...restProps` — additional HTML attributes spread onto the div.

## Usage

```tsx
<FloatingPanel
  open={showPanel}
  label="Options"
>
  {children}
</FloatingPanel>
```

```tsx
<FloatingPanel
  open={showPanel}
  label="Options"
>
  <p>Panel content</p>
</FloatingPanel>
```

```tsx
<FloatingPanel
  open={filtersVisible}
  label="Filters"
>
  <form>...</form>
</FloatingPanel>
```

## Keyboard

- None — this is a passive container; consumers should implement focus management and Escape-to-close as needed

## Accessibility

- role="region" identifies the panel as a landmark region
- aria-label provides an accessible name for the region

## Internationalization

- The label prop allows localized accessible names; no hardcoded user-facing strings

## References

- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
