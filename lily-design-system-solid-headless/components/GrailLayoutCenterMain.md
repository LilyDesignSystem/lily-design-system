# GrailLayoutCenterMain

A headless container for the center main content section of a GrailLayout. It holds the primary page content and is flanked by the left and right sidebars.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Content to render inside the center main section.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<GrailLayoutCenterMain>{children}</GrailLayoutCenterMain>
```

```tsx
<GrailLayoutCenterMain>
  <main>Primary content</main>
</GrailLayoutCenterMain>
```

## Keyboard

- None. Structural layout component with no interactive behavior.

## Accessibility

- No explicit ARIA attributes; consumers use semantic landmarks within sections

## Internationalization

- No hardcoded user-facing strings
