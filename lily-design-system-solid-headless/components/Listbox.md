# Listbox

A headless listbox that presents a list of selectable options using the ARIA listbox role with full keyboard navigation. Two navigation models, chosen via `navigation`:

"roving-focus" (default, unchanged since this component's introduction) — real DOM focus moves between child `[role="option"]` elements; arrows wrap at the ends; no typeahead, paging, or activation callback.

"active-descendant" (added for consumers needing the full WAI-ARIA APG listbox keyboard contract, e.g. an icon-button-triggered picker) — the listbox root itself holds real focus and tracks a virtual cursor via `aria-activedescendant`, mirrored by a controlled/uncontrolled `activeIndex` so the consumer's own option rendering can apply `data-active`/`aria-selected` at that index. Adds `clamp` (vs. wrap), typeahead, PageUp/PageDown paging, and `onActivate`/`onEscape`/`onTabOut` callbacks so the consumer decides what "select" / "cancel" / "leave" actually do.

## Props

- `class` — string, optional. CSS class name.
- `baseClass` — string, default "listbox". The base class token itself (replaces "listbox" outright, not appended).
- `as` — ValidComponent, default "div". Root element tag. A consumer whose spec requires e.g. a `<ul>` root sets as="ul".
- `label` — string, required. Accessible name applied via aria-label.
- `children` — JSX.Element, required. Option elements (should have role="option" and tabindex="-1").
- `navigation` — "roving-focus" | "active-descendant", default "roving-focus".
- `activeIndex` — number, optional. Controlled virtual cursor position (active-descendant mode only). -1 means no option is active.
- `defaultActiveIndex` — number, default -1. Initial cursor when uncontrolled.
- `onActiveIndexChange` — (index: number) => void, optional. Fires on every cursor move (active-descendant mode only).
- `clamp` — boolean, default false. Arrow keys clamp at the ends instead of wrapping (active-descendant mode only; roving-focus always wraps).
- `typeahead` — boolean, default false. Printable characters move the cursor to the next option whose text starts with the typed buffer, cycling on a repeated character (active-descendant mode only).
- `pageSize` — number, default 10. PageUp/PageDown move the cursor by this many options, clamped (active-descendant mode only).
- `onActivate` — (index: number) => void, optional. Enter/Space on the active option (active-descendant mode only).
- `onEscape` — () => void, optional. Escape pressed (active-descendant mode only).
- `onTabOut` — (event: KeyboardEvent) => void, optional. Tab pressed, called BEFORE the browser processes the key (not prevented) so the consumer can move focus first — e.g. to the trigger button — before Tab's default action computes the next stop from wherever focus ends up (active-descendant mode only).
- `ref` — forwarded to the rendered root element.
- `...restProps` — additional HTML attributes spread onto the root.

## Usage

```tsx
<Listbox label="Fruits">
  <div
    role="option"
    tabindex="-1"
  >
    Apple
  </div>
</Listbox>
```

```tsx
<Listbox label="Fruits">
  <div
    role="option"
    tabindex="-1"
  >
    Apple
  </div>
  <div
    role="option"
    tabindex="-1"
  >
    Banana
  </div>
</Listbox>
```

```tsx
// active-descendant mode: consumer owns rendering each option's id/aria-selected/data-active from the active index
<Listbox
  label="Fruits"
  navigation="active-descendant"
  clamp
  activeIndex={activeIndex}
  onActiveIndexChange={setActiveIndex}
  onActivate={(i) => choose(fruits[i])}
>
  {fruits.map((fruit, i) => (
    <div
      role="option"
      id={`fruit-${i}`}
      aria-selected={i === activeIndex ? "true" : "false"}
      data-active={i === activeIndex ? "" : undefined}
    >
      {fruit}
    </div>
  ))}
</Listbox>
```

## Keyboard

- roving-focus: ArrowDown/ArrowUp move focus and wrap; Home/End jump. active-descendant: ArrowDown/ArrowUp move the cursor (wrap unless `clamp`); Home/End jump; PageUp/PageDown move by `pageSize` (clamped); typeahead when `typeahead` is set; Enter/Space calls `onActivate`; Escape calls `onEscape`; Tab calls `onTabOut` without being prevented.

## Accessibility

- role="listbox" identifies the container as a listbox widget
- aria-label provides an accessible name describing the listbox purpose
- roving-focus: child elements should use role="option" and optionally aria-selected
- active-descendant: the root carries aria-activedescendant and tabindex="-1"; the consumer's option elements carry the matching id

## Internationalization

- The label prop accepts any translated string
- All option content comes through the children prop
- No hardcoded user-facing strings
