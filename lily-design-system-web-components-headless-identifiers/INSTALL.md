# Install

This is the Web Components headless national identifier components: the 188 national personal identifier components (an input and a view for each of 94 identifier types), the add-on to the headless library.

Its source is the `lily-design-system-web-components-headless-identifiers/` directory of the canonical Lily Design System™
monorepo at <https://github.com/LilyDesignSystem/lily-design-system>. Issues and pull requests are handled there.

Full documentation and the searchable component catalog: <https://lilydesignsystem.com/>

## Install

```sh
npm install @lilydesignsystem/web-components-headless-identifiers
```

Import any of the 188 national identifier components from the package root; the barrel is
tree-shakeable (`sideEffects: false`), so your bundler drops what you do not use.

The components ship semantic HTML, ARIA, focus management, and keyboard
behaviour — and **no CSS**. Style them through the kebab-case class hook on each
root element. See the canonical
[css-style-sheet-template.css](https://github.com/LilyDesignSystem/lily-design-system/blob/main/css-style-sheet-template.css)
for a hook per component, and the 45 ready-made stylesheets in
[themes/](https://github.com/LilyDesignSystem/lily-design-system/tree/main/themes).

## License

Free open source, under your choice of MIT, Apache-2.0, GPL-2.0-only,
GPL-3.0-only, BSD-3-Clause, OGL-UK-3.0, CC-BY-SA-4.0, or CECILL-B. See [LICENSE.md](LICENSE.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work happens in the canonical monorepo.

---

Lily™ and Lily Design System™ are trademarks.
