# Lily Design System™: Swift

A Swift package that brings Lily's semantics, accessibility contracts and worldwide rules to SwiftUI apps on iPhone and iPad.
Research, decisions and plan: [spec/apple-swift](../spec/apple-swift/index.md). Status: **early**; releases are git tags (the latest is 0.3.0) on the read-only export repository <https://github.com/LilyDesignSystem/lily-design-system-swift> (tasks.md Phase 44).

## Products

| Product    | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | State                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `LilyCore` | Pure Swift, no UI: search folding and highlighting, middle truncation, clinical formatting (ages, durations, partial dates, meter scales), text length, identifier validators, label packs. Also builds on Linux (on the main branch).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Ported from `shared/` and proved equal to the TypeScript by `shared/vectors/`. |
| `LilyUI`   | SwiftUI components with style protocols: `Field`, `ErrorSummary`, `SummaryList` / `SummaryListItem`, `WarningText`, `LilyAlert`, `Badge`, `Tag`, `Card`, `InsetText`, `RailNav` / `RailLink`, `NestNav` / `NestList` / `NestListItem` / `NestButton` / `NestBackButton`, `ChatList` / `ChatListItem` / `ChatMessage`, `StreamingText`, `ToolCall` / `ToolCallName` / `ToolCallStatus` / `ToolCallInput` / `ToolCallOutput` / `ToolCallError`, `ChatComposer`, `ObservationView`, `AgeView`, `DurationView`, `AllergyRecordList`, `AllergyRecordListItem`, `MedicationView`, `EarlyWarningScoreView`, `DecisionSupportCard`, `RecordList`, `RecordListItem`, `DateField`, `QuantityInput`, `RepeatableFieldset`, `StepList`, `InternationalPatientSummary`, `InternationalPatientSummarySection`. | First slice (P44-T3).                                                          |

| `LilyThemes` | Generated tokens (`bin/generate-mobile-tokens`): `LilyTokens.light`, `.dark`, `.nhsEnglandPatients`, `.govUk`, `.uswds`, `.japanDigitalAgency`, `.lightHighContrast`, `.darkHighContrast`, each with the 20 colour roles in sRGB and the radii and border in points; and the themed `.lily` styles, applied together with `.lilyTheme(.light)`. | Light and dark pairs tested at 4.5:1; every component rendered in every theme. |
| `LilyUIExamples` | A worked example of every `LilyUI` component (real words, its code beside it) and `ExampleCatalog`, a searchable list with a detail screen per component: the mobile form of the web apps' `/components` routes. | Every example renders in tests. |

`LilyIdentifiers` has begun: the national identifier inputs and views, a separate product as on the web, starting with England's NHS number (P44-T4); the validators are in `LilyCore`. Requirements: Swift 6 language mode, iOS 18 / iPadOS 18 or later (macOS 15 for
tests), no third-party runtime dependency.

## Install

```swift
.package(url: "https://github.com/LilyDesignSystem/lily-design-system-swift.git", from: "0.3.0"),
```

The export repository is read-only: it is the `lily-design-system-swift/` directory of the monorepo, pushed by `make publish-swift`. Send issues and pull requests to the monorepo.

## Use

```swift
import LilyUI

struct ContactForm: View {
    @State private var name = ""
    @State private var nameError: String?

    var body: some View {
        Form {
            if let nameError {
                ErrorSummary(title: "There is a problem", problems: [.init(nameError) { /* focus the name field */ }])
            }
            Field(label: "Full name", description: "As it appears on your passport", error: nameError,
                  required: true, requiredLabel: "required") {
                TextField("", text: $name).textContentType(.name)
            }
            WarningText(prefix: "Warning", text: "You can be fined up to £5,000 if you do not register.")
        }
    }
}
```

Every word is the app's, in the app's language: Lily has no default text. Change the look with a style, never by wrapping:
`.fieldStyle(MyFieldStyle())`. A style receives a configuration and draws it; the component keeps the accessibility label,
hint, traits and announcements outside the style, so no style can change what VoiceOver says.

To browse every component on a device, host the catalog in any SwiftUI app:

```swift
import LilyUIExamples

@main struct CatalogApp: App {
    var body: some Scene {
        WindowGroup { ExampleCatalog(title: "Components", searchPrompt: "Search components") }
    }
}
```

To draw the components with a theme, add `LilyThemes` and set it once, near the root:

```swift
import LilyThemes

ContentView()
    .lilyTheme(colorScheme == .dark ? .dark : .govUk)
```

The themed styles use only the colour pairs the web themes gate at 4.5:1; a severity colour is a rail or a border, never text.

## Rules

- Native controls first: Lily ships no button, toggle, picker, date picker, sheet, alert or navigation. See
  [mobile/components-mobile.tsv](../mobile/components-mobile.tsv) for each component's Apple decision.
- Text comes from parameters of type `String`, shown with `Text(verbatim:)`, so Lily never looks a string up in its own bundle.
- Dynamic Type, Reduce Motion, contrast and language are the system's; no component reads or overrides them except to adapt.
- Spoken descriptions skip blank parts. A badge with a blank accessibility label uses its visible text.
- Spoken joins are line breaks, never words or punctuation of Lily's own.

## Develop

```sh
swift build && swift test                       # macOS: LilyCore vectors and LilyUI semantics
./coverage.sh                                   # coverage; fails if LilyCore is below 100%
xcodebuild -scheme LilyDesignSystem-Package -destination 'generic/platform=iOS Simulator' build
bin/sync-shared-modules                          # from the monorepo root: refresh Tests/LilyCoreTests/vectors
```

Edit `shared/vectors/` in the monorepo, never the copy here.

---

Lily™ and Lily Design System™ are trademarks.
