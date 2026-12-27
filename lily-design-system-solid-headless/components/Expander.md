# Expander

An expander that shows or hides additional content with a toggle button. Similar to native `<details>`/`<summary>` but uses a `<button>` trigger with aria-expanded and aria-controls for full control over behavior. Useful for FAQ sections, collapsible panels, settings groups, and progressive disclosure.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Button text and accessible name for both the button and content region.
- `expanded` — boolean, default false. Whether the content is visible; bindable.
- `children` — JSX.Element, required. Expandable content rendered when expanded is true.
- `...restProps` — additional HTML attributes spread onto the outer `<div>` wrapper.

## Usage

```tsx
<Expander
  label="Show details"
  expanded={expanded}
  onChange={setExpanded}
>
  Content
</Expander>
```

```tsx
<Expander
  label="Show details"
  expanded={expanded}
  onChange={setExpanded}
>
  <p>Details here...</p>
</Expander>
```

```tsx
<Expander
  label="Advanced settings"
  expanded={showAdvanced}
  onChange={setShowAdvanced}
>
  <form>...</form>
</Expander>
```

## Trigger, actions and region

```tsx
<Expander
  label="Opening date"
  trigger="Opening date: 1 May"
  actions={<button type="button">Clear</button>}
  region={false}
>
  <fieldset>
    <legend>Opening date</legend>...
  </fieldset>
</Expander>
```

- `trigger`: the button's content in place of the label (a summary, a count, a decorative chevron). Phrasing content only, no controls; its text is the button's name.
- `actions`: controls beside the button, never inside it, in `.expander-actions`, between the button and the content.
- `region`: `true` by default. Turn it off when the content names itself, such as a fieldset with a legend, so the name is not announced twice.

## Keyboard

- Enter: toggles the expander open/closed (native button behavior)
- Space: toggles the expander open/closed (native button behavior)
- Tab: moves focus to/from the toggle button

## Accessibility

- aria-expanded on the button indicates whether content is visible
- aria-controls references the ID of the expandable content region
- role="region" on the content container identifies the expandable area
- aria-label on the content region provides an accessible name

## Internationalization

- The label prop accepts any string; consumers provide localized text

## References

- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
