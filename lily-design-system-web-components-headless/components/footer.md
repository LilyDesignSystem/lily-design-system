# Footer

A page or section footer landmark: a native `<footer>`, which provides the contentinfo landmark role.

- Element: `<lily-footer>`

## Usage

From the Storybook story, `components/footer.stories.ts`.

```html
<lily-footer label="Site footer"><p>© 2026 Lily Design System</p></lily-footer>
```

## Attributes

- `label` — optional. Accessible name to distinguish this footer from others on the page, via aria-label.
- `...rest` — spread onto the `<footer>`.

## References

- `components/footer/index.md` (canonical contract)
