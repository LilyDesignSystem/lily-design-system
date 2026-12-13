# Install

This is the Kotlin package for Jetpack Compose apps on Android: Gradle modules with a first slice of the catalog (lily-compose, lily-compose-themes, lily-compose-examples) on rules in lily-core.

Its source is the `lily-design-system-kotlin/` directory of the canonical Lily Design System™
monorepo at <https://github.com/LilyDesignSystem/lily-design-system>. Issues and pull requests are handled there.

Full documentation and the searchable component catalog: <https://lilydesignsystem.com/>

## Install

Not on Maven Central yet: build the modules from a copy of the monorepo and depend on the project, as the
[Kotlin tutorial](https://lilydesignsystem.com/tutorials/kotlin/) shows:

```kotlin
implementation(project(":lily-compose"))
```

To build and test the modules (JDK 17 or later and the Android SDK, with `JAVA_HOME` and `ANDROID_HOME` set):

```sh
git clone https://github.com/LilyDesignSystem/lily-design-system.git
cd lily-design-system/lily-design-system-kotlin
./gradlew test
```

## License

Free open source, under your choice of MIT, Apache-2.0, GPL-2.0-only,
GPL-3.0-only, BSD-3-Clause, OGL-UK-3.0, CC-BY-SA-4.0, or CECILL-B. See [LICENSE.md](LICENSE.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work happens in the canonical monorepo.

---

Lily™ and Lily Design System™ are trademarks.
