# FileManager

A file browser landmark for navigating and managing files: a `<div role="region">`. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The consumer supplies all file listing, folder navigation, and action controls as light-DOM children — this component contributes only the named landmark.

- Element: `<lily-file-manager>`

## Usage

From the Storybook story, `components/file-manager.stories.ts`.

```html
<lily-file-manager label="Project files"
  ><ul>
    <li>document.pdf</li>
    <li>image.png</li>
    <li>data.csv</li>
  </ul></lily-file-manager
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the region, via aria-label.

## References

- `components/file-manager/index.md` (canonical contract)
- WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region
