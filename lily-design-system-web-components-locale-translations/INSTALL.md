# Install

This is the Web Components locale-translations package: per-locale label packs and CLDR time zone names (64 locales) for the grid-like helpers and the time zone picker.

Its source is the `lily-design-system-web-components-locale-translations/` directory of the canonical Lily Design System™
monorepo at <https://github.com/LilyDesignSystem/lily-design-system>. Issues and pull requests are handled there.

Full documentation and the searchable component catalog: <https://lilydesignsystem.com/>

## Install

```sh
npm install @lilydesignsystem/web-components-locale-translations
```

It ships data and a loader, no markup and no CSS: each locale's label pack and its CLDR time zone names. A pack
never falls back to another language. 63 of the 64 packs are unreviewed machine drafts; have a native speaker check
screen-reader wording. Contract:
[spec/label-packs/index.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/label-packs/index.md).

## License

Free open source, under your choice of MIT, Apache-2.0, GPL-2.0-only,
GPL-3.0-only, BSD-3-Clause, OGL-UK-3.0, CC-BY-SA-4.0, or CECILL-B. See [LICENSE.md](LICENSE.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work happens in the canonical monorepo.

---

Lily™ and Lily Design System™ are trademarks.
