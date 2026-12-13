# Hero

A large box or image with a title and description. Renders a native `<section>`, which is a labelled region landmark when aria-label is present.

- Element: `<lily-hero>`

## Usage

From the Storybook story, `components/hero.stories.ts`.

```html
<lily-hero label="Welcome"
  ><h1>Welcome to Lily</h1>
  <p>A headless, accessible design system.</p></lily-hero
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the hero section, via aria-label.

## References

- `components/hero/index.md` (canonical contract)
