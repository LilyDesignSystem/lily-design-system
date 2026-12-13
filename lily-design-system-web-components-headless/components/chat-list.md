# ChatList

An ordered list of ChatListItem components, typically each containing a ChatMessage, within a ChatNav.

- Element: `<lily-chat-list>`

## Usage

From the Storybook story, `components/chat-list.stories.ts`.

```html
<lily-chat-list label="Conversation"
  ><li>Hello!</li>
  <li>How can I help?</li></lily-chat-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<ol>`.

## References

- `components/chat-list/index.md` (canonical contract)
