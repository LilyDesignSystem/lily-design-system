# Install

This is the Web Components example application: a fully styled reference app demonstrating every catalog component.

Its source is the `lily-design-system-web-components-locale-translations/` directory of the canonical Lily Design System™
monorepo at <https://github.com/LilyDesignSystem/lily-design-system>. Issues and pull requests are handled there.

Full documentation and the searchable component catalog: <https://lilydesignsystem.com/>

## Run this example application

```sh
git clone https://github.com/LilyDesignSystem/lily-design-system.git
cd lily-design-system/lily-design-system-web-components-locale-translations
npm install
npm run dev
```

It ships three required routes — `/`, `/components` (the full searchable catalog),
and `/components/{slug}` (a live demo per component) — plus composed-page
demonstrations. The stylesheet targets Lily's kebab-case class names directly, with
no CSS-framework dependency; the current visual reference is the NHS UK design
system.

Lily is not affiliated with or endorsed by NHS.

## License

Free open source, under your choice of MIT, Apache-2.0, GPL-2.0-only,
GPL-3.0-only, BSD-3-Clause, OGL-UK-3.0, CC-BY-SA-4.0, or CECILL-B. See [LICENSE.md](LICENSE.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work happens in the canonical monorepo.

---

Lily™ and Lily Design System™ are trademarks.
