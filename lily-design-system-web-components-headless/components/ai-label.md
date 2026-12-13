# AiLabel

An indicator of AI instances that is a pathway to AI explainability. A `<span>` for inline placement. This is the first layer of AI explainability; consumers can wrap it in a button or attach a popover for deeper explainability content.

- Element: `<lily-ai-label>`

## Usage

From the Storybook story, `components/ai-label.stories.ts`.

```html
<lily-ai-label
  label="AI-generated summary"
  text="AI"
></lily-ai-label>
```

## Attributes

- `label` — accessible name via aria-label, default "AI".
- `text` — visible text displayed inside the indicator, default "AI".

## References

- `components/ai-label/index.md` (canonical contract)
- Carbon Design System AI Label: https://carbondesignsystem.com/components/ai-label/usage/
