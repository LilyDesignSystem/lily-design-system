# GrailLayoutLeftAside

A headless container for the left aside section of a GrailLayout. It typically contains navigation menus, filters, or supplementary content.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Content to render inside the left aside.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<GrailLayoutLeftAside>{children}</GrailLayoutLeftAside>
```

```tsx
<GrailLayoutLeftAside>
  <nav>Navigation menu</nav>
</GrailLayoutLeftAside>
```

## Keyboard

- None. Structural layout component with no interactive behavior.

## Accessibility

- No explicit ARIA attributes; consumers use semantic landmarks within sections

## Internationalization

- No hardcoded user-facing strings
