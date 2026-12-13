# EndNotes

A section of titled endnote items at the end of an article (methodology, sources, credits, corrections). Inspired by Reuters Graphics EndNotes.

- Element: `<lily-end-notes>`

## Usage

From the Storybook story, `components/end-notes.stories.ts`.

```html
<lily-end-notes label="End notes"
  ><h2>Sources</h2>
  <p>Data compiled from public records.</p></lily-end-notes
>
```

## Attributes

- `label` — required. Accessible name, via aria-label.
- `...rest` — spread onto the `<section>`.

## References

- `components/end-notes/index.md` (canonical contract)
