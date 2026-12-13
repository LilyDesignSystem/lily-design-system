# ChatMessage

One chat conversation message entry: an `<article>` for self-contained message semantics (author avatar, author name, time, content are all consumer-supplied children).

- Element: `<lily-chat-message>`

## Usage

From the Storybook story, `components/chat-message.stories.ts`.

```html
<lily-chat-message label="Message from Alex, 10:00"
  ><p>Author: Alex</p>
  <time datetime="2026-09-04T10:00">10:00</time>
  <p>Hey, are we still on for today?</p></lily-chat-message
>
```

## Attributes

- `label` — optional. Accessible description of the message, via aria-label.
- `...rest` — spread onto the `<article>`.

## References

- `components/chat-message/index.md` (canonical contract)
- MDN HTML article element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/article
