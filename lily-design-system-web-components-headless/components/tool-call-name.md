# ToolCallName

A headless inner part of ToolCall: the name of the tool in a tool call, shown in the summary. Contract: a plain wrapper with the base class and children. Renders a `<span class="tool-call-name">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-tool-call-name>`

## Usage

From the Storybook story, `components/tool-call-name.stories.ts`.

```html
<lily-tool-call-name label="ToolCallName">Text</lily-tool-call-name>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<span>`.

## References

- `components/tool-call-name/index.md` (canonical contract)
