# GrailLayoutBottomFooter

A headless container for the bottom footer section of a GrailLayout. It spans the full width of the layout and typically contains copyright, links, or site-wide footer content.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Content to render inside the bottom footer section.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<GrailLayoutBottomFooter>{children}</GrailLayoutBottomFooter>
```

```tsx
<GrailLayoutBottomFooter>
  <footer>Site Footer</footer>
</GrailLayoutBottomFooter>
```

## Keyboard

- None. Structural layout component with no interactive behavior.

## Accessibility

- No explicit ARIA attributes; consumers use semantic landmarks within sections

## Internationalization

- No hardcoded user-facing strings
