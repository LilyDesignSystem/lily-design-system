# ClipboardCopyButton

A button that copies text to the clipboard.

## Canonical documentation

See [components/clipboard-copy-button/index.md](../../../components/clipboard-copy-button/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Nunjucks usage

```njk
{% from "components/clipboard-copy-button/macro.njk" import clipboardCopyButton %}

{{ clipboardCopyButton({ text: "Copy code", target: "#code" }) }}
```

Run `autoInit(document)` from `components/widget-init.js` once after rendering. Run the returned cleanup functions before removing the widget. The button reads the target's current value or text on click. An explicit `clipboardText` takes precedence, including an empty string.

Pass `fallback` (`data-clipboard-fallback`) a selector for the element that shows the text: when the copy fails (no Clipboard API, as on a plain-HTTP page, or permission refused), its text is selected, a field also focused, so the person can copy it by hand. Say so in your `lily-error` message.

Use the bubbling `lily-success` and `lily-error` events to announce the result in your app's language. Set `data-duration` through `attributes` to change the 2000 ms feedback interval.

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
