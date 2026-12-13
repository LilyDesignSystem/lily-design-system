# GrailLayoutTopHeader

A headless container for the top header section of a GrailLayout. It spans the full width of the layout and typically contains site branding, navigation, or a top bar.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Content to render inside the top header section.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<GrailLayoutTopHeader>{children}</GrailLayoutTopHeader>
```

```tsx
<GrailLayoutTopHeader>
  <header>Site Header</header>
</GrailLayoutTopHeader>
```

## Keyboard

- None. Structural layout component with no interactive behavior.

## Accessibility

- No explicit ARIA attributes; consumers use semantic landmarks within sections

## Internationalization

- No hardcoded user-facing strings
