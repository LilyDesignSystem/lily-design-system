# GrailLayoutRightAside

A headless container for the right aside section of a GrailLayout. It typically contains supplementary content, ads, related links, or contextual information.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Content to render inside the right aside.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<GrailLayoutRightAside>{children}</GrailLayoutRightAside>
```

```tsx
<GrailLayoutRightAside>
  <aside>Supplementary content</aside>
</GrailLayoutRightAside>
```

## Keyboard

- None. Structural layout component with no interactive behavior.

## Accessibility

- No explicit ARIA attributes; consumers use semantic landmarks within sections

## Internationalization

- No hardcoded user-facing strings
