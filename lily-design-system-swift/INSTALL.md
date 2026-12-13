# Install

This is the Swift package for SwiftUI apps on iPhone and iPad: a first slice of the catalog (LilyUI, LilyIdentifiers, LilyThemes, LilyUIExamples) on rules in LilyCore.

Its source is the `lily-design-system-swift/` directory of the canonical Lily Design System™
monorepo at <https://github.com/LilyDesignSystem/lily-design-system>. Issues and pull requests are handled there.

Full documentation and the searchable component catalog: <https://lilydesignsystem.com/>

## Install

Add the package in Xcode (File, Add Package Dependencies) or to `Package.swift`, then add the `LilyUI` product, and
`LilyIdentifiers` for the national identifiers, to your target:

```swift
.package(url: "https://github.com/LilyDesignSystem/lily-design-system-swift.git", from: "0.1.0"),
```

That repository is a read-only export of this directory. To work on the package itself:

```sh
git clone https://github.com/LilyDesignSystem/lily-design-system.git
cd lily-design-system/lily-design-system-swift
swift test
```

## License

Free open source, under your choice of MIT, Apache-2.0, GPL-2.0-only,
GPL-3.0-only, BSD-3-Clause, OGL-UK-3.0, CC-BY-SA-4.0, or CECILL-B. See [LICENSE.md](LICENSE.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work happens in the canonical monorepo.

---

Lily™ and Lily Design System™ are trademarks.
