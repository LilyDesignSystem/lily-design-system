# Clipboard Copy Button

A clipboard component provides a button that copies specified text to the system clipboard when activated. It uses the Clipboard API (`navigator.clipboard.writeText`) and exposes success and error callbacks for consumer-defined feedback.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

The component tracks a `copied` state that resets after `duration` milliseconds (2 seconds by default). This state is exposed via a `data-copied` attribute on the button, allowing consumers to show visual feedback (e.g., a "Copied!" indicator) through CSS selectors like `[data-copied="true"]`.

## Implementation Notes

- Renders a `<button type="button">` with `aria-label` for the copy action
- Uses `navigator.clipboard.writeText` for async clipboard access
- reactive state tracks `copied` status, which resets to `false` after `duration` milliseconds (2 seconds by default)
- The `data-copied` attribute reflects the copied state for CSS-based feedback
- Optional `children` slot allows custom button content
- Starting a new copy clears previous feedback. Only the latest request can start a write, select fallback text, or report a result. The browser may still complete a write it already received.
- Removing the component cancels pending feedback. A duration outside the browser timer range of 0 through 2147483647 milliseconds reports an error before requesting text.
- Callbacks `onsuccess` and `onerror` let consumers respond to copy results

## Props

- `text`: string (required unless `copy` is given) -- the text to copy to the clipboard
- `copy`: () => string | Promise<string> (optional) -- returns the text at click time, after any work it needs, such as renewing a session for a link; wins over `text`. If it throws, nothing is copied and `onerror` gets the error
- `fallback`: HTMLElement (optional) -- when the copy fails (no Clipboard API, permission refused, or `copy` threw), this element's text is selected (a field is also focused) so the person can copy it by hand; say so in your error message
- `duration`: number (default: 2000) -- milliseconds `data-copied` stays `"true"` after a copy; a new copy restarts it, and unmounting clears it
- `label`: string (required) -- accessible label for the copy button via `aria-label`
- `onsuccess`: () => void (default: undefined) -- callback invoked after a successful copy
- `onerror`: (error: unknown) => void (default: undefined) -- callback invoked if the copy fails
- `children`: slot (default: undefined) -- optional custom button content

## Usage

Copy a URL to the clipboard:

```html
<ClipboardCopyButton
  text="https://example.com"
  label="Copy link"
/>
```

Copy button with custom content and success callback:

```svelte
<ClipboardCopyButton
  text={code}
  label="Copy code"
  onsuccess={handleCopied}
>
  Copy to clipboard
</ClipboardCopyButton>
```

Copy button next to a reference number:

```html
<div class="reference-row">
  <span>Booking ref: <strong>ABC-12345</strong></span>
  <ClipboardCopyButton
    text="ABC-12345"
    label="Copy booking reference"
  />
</div>
```

Copy button alongside an API key:

```svelte
<Field label="API Key">
  <div class="input-with-copy">
    <TextInput
      label="API Key"
      value={apiKey}
      disabled
    />
    <ClipboardCopyButton
      text={apiKey}
      label="Copy API key"
      onsuccess={() => toast("API key copied")}
      onerror={(err) => toast("Copy failed: " + err)}
    />
  </div>
</Field>
```

Package-manager tabs (a recipe, not a component): one command shown as pnpm, npm, yarn and bun tabs, each panel with its
own copy button. The command strings are content, so the page supplies them; nothing detects the user's package manager.
`TabBar` marks the tabs, `TabPanel` shows one command at a time, `Code` holds the text, and the copy button copies exactly
the visible command. Each panel has its own button so the accessible name can say which command it copies.

```svelte
<TabBar label="Install with">
  <TabBarButton
    id="pm-pnpm"
    selected
    controls="pm-pnpm-panel">pnpm</TabBarButton
  >
  <TabBarButton
    id="pm-npm"
    controls="pm-npm-panel">npm</TabBarButton
  >
  <TabBarButton
    id="pm-yarn"
    controls="pm-yarn-panel">yarn</TabBarButton
  >
  <TabBarButton
    id="pm-bun"
    controls="pm-bun-panel">bun</TabBarButton
  >
</TabBar>
<TabPanel
  id="pm-pnpm-panel"
  labelledBy="pm-pnpm"
  selected
>
  <Code>pnpm add @lilydesignsystem/svelte-headless</Code>
  <ClipboardCopyButton
    text="pnpm add @lilydesignsystem/svelte-headless"
    label="Copy the pnpm command"
  />
</TabPanel>
<TabPanel
  id="pm-npm-panel"
  labelledBy="pm-npm"
  selected={false}
>
  <Code>npm install @lilydesignsystem/svelte-headless</Code>
  <ClipboardCopyButton
    text="npm install @lilydesignsystem/svelte-headless"
    label="Copy the npm command"
  />
</TabPanel>
```

Repeat the panel for yarn (`yarn add …`) and bun (`bun add …`). Keep the selected tab and the panels' `selected` in step in
your own state; a selection may be remembered in `localStorage` so every install block on a site follows the reader's choice.

## Keyboard Interactions

- Enter/Space: Activate the copy button (native button behavior)

## ARIA

- `aria-label` -- describes the copy action for screen readers
- `data-copied` -- reflects `"true"` or `"false"` for CSS-based visual feedback (not an ARIA attribute, but useful for consumer styling)

## When to Use

- Use next to text content that users frequently need to copy, such as URLs, code snippets, or API keys.
- Use when a one-click copy action improves user efficiency over manual text selection.
- Use alongside reference numbers, tracking codes, or identifiers that users need to paste elsewhere.
- Use in code documentation to let users quickly copy example commands or snippets.
- Use next to share links or invite URLs.

## When Not to Use

- Do not use for general-purpose buttons -- use Button instead.
- Do not use when the text is already easily selectable and rarely needs copying.
- Do not use for large blocks of text -- provide a download link instead.

## Headless

This headless ClipboardCopyButton component provides a `<button>` with `aria-label`, Clipboard API integration (`navigator.clipboard.writeText`), automatic `copied` state tracking with 2-second reset, and `data-copied` attribute for styling hooks. The consumer provides all visual styling including button appearance, copy/success icons, tooltip feedback, and animations.

## Styles

The consumer provides all CSS styling. The component renders with a `.clipboard-copy-button` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<button>` element with class `clipboard-copy-button`
- Verify aria-label` -- describes the copy action for screen readers
- Verify keyboard interactions work correctly
- Verify pass-through attributes are applied

## Advice

- **Designers**: Provide clear visual feedback when copying succeeds, such as a checkmark icon or "Copied!" text. Keep the button close to the content it copies.
- **Developers**: Use the `data-copied` attribute (e.g., `[data-copied="true"]`) in CSS to show success state. Handle the `onerror` callback for browsers that restrict clipboard access.

## Related components

- `button` — a generic clickable button element
- `icon-button` — a button containing only an icon with a required accessible label
- `share-page` — a component for sharing the page on social media

## Known limitations

None known.

## References

- ClipboardCopyButton API: https://developer.mozilla.org/en-US/docs/Web/API/ClipboardCopyButton/writeText

---

Lily™ and Lily Design System™ are trademarks.
