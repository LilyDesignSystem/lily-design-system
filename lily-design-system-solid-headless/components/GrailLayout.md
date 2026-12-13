# GrailLayout

A headless container that provides the classic "holy grail" web design structure with five sections: a full-width top header, a left sidebar, a center content area, a right sidebar, and a full-width bottom footer. Renders a `<div>` with no layout styles, allowing consumers to apply CSS Grid, Flexbox, or any layout system.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Layout section elements to render.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<GrailLayout>{children}</GrailLayout>
```

```tsx
<GrailLayout>
  <GrailLayoutTopHeader>Header</GrailLayoutTopHeader>
  <GrailLayoutLeftAside>Left sidebar</GrailLayoutLeftAside>
  <GrailLayoutCenterMain>Main content</GrailLayoutCenterMain>
  <GrailLayoutRightAside>Right sidebar</GrailLayoutRightAside>
  <GrailLayoutBottomFooter>Footer</GrailLayoutBottomFooter>
</GrailLayout>
```

## Keyboard

- None. Structural layout component with no interactive behavior.

## Accessibility

- No explicit ARIA attributes; consumers use semantic landmarks within sections

## Internationalization

- No hardcoded user-facing strings

## References

- CSS Grid Layout: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout
