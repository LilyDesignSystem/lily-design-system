# Header

A page or section header area. Renders a native `<header>`, which implicitly carries role="banner" when it is a direct child of `<body>`.

- Element: `<lily-header>`

## Usage

From the Storybook story, `components/header.stories.ts`.

```html
<lily-header label="Site header"><h1>Site title</h1></lily-header>
```

## Attributes

- `label` — optional. Accessible name, via aria-label; useful when a page has multiple header regions.

## References

- `components/header/index.md` (canonical contract)
