# Comment

A `<div>` for a single comment — anything expressing an opinion, observation, or explanation. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. The consumer's own light-DOM children (avatar, author, timestamp, body, nested replies, …) stay exactly where they are.

- Element: `<lily-comment>`

## Usage

From the Storybook story, `components/comment.stories.ts`.

```html
<lily-comment label="Comment by Ada Lovelace"
  ><p>Great write-up, thank you for sharing this.</p></lily-comment
>
```

## Attributes

- `label` — optional. Accessible label for the comment, via aria-label.

## References

- `components/comment/index.md` (canonical contract)
