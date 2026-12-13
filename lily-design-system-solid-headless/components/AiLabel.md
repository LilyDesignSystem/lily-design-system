# AiLabel

A headless inline indicator that communicates the presence of AI-generated content and provides a pathway to AI explainability. Renders a `<span>` element with visible text and accessible labelling. Used wherever AI is generating, modifying, or enhancing content to reinforce AI transparency, accountability, and explainability.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional, no default. Accessible name via aria-label.
- `text` — string, required. No default: the words are yours. Visible text displayed inside the indicator.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<AiLabel text="AI" label="AI generated content" />
<AiLabel text="AI generated" label="AI generated content" />
```

```tsx
<p>
  This summary was created by{" "}
  <AiLabel
    text="AI"
    label="Artificial intelligence"
  />{" "}
  based on your documents.
</p>
```

## Keyboard

- None at component level; wrap in `<button>` for interactive explainability

## Accessibility

- aria-label provides an accessible name for the AI indicator

## Internationalization

- The text and label props are the only user-facing strings
- Consumer provides localized values for both props

## References

- Carbon Design System AI Label: https://carbondesignsystem.com/components/ai-label/usage/
