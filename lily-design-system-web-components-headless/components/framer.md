# Framer

A container for framed content display (screenshots, artwork, embedded content) with a decorative border the consumer styles. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-framer>`

## Usage

From the Storybook story, `components/framer.stories.ts`.

```html
<lily-framer label="Screenshot of the application dashboard"
  ><img
    src="https://placehold.co/300x200"
    alt="Dashboard showing metrics"
/></lily-framer>
```

## Attributes

- `label` — optional. Accessible name for the framed content, via aria-label — set only when the frame carries semantic meaning beyond decoration.

## References

- `components/framer/index.md` (canonical contract)
- Reuters Graphics Framer component: https://github.com/reuters-graphics/graphics-components
