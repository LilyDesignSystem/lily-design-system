---
name: lily-design-system-swift-skill
description: Explains how to use Lily Design System in a SwiftUI app on iPhone and iPad - the Swift package's products (LilyCore, LilyUI, LilyThemes, LilyIdentifiers, LilyUIExamples), which web component has a native SwiftUI control and which has a Lily view, style protocols and theming, national identifier inputs and validators, and testing. Use when someone asks how to use Lily in Swift, SwiftUI, iOS or iPadOS, which view matches a Lily component, how to theme or restyle one, or how to validate an NHS number in Swift.
license: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
---

# Lily Design System™ — Swift and SwiftUI

[`lily-design-system-swift`](../lily-design-system-swift/) is early: a first slice of the catalog for iOS and iPadOS 18 or later,
in Swift 6 language mode, with no third-party runtime dependency. Releases are tags on a read-only export repository.

```swift
.package(url: "https://github.com/LilyDesignSystem/lily-design-system-swift.git", from: "0.3.0"),
```

## Products

- **`LilyUI`**: the SwiftUI views. The list is in the package's [README](../lily-design-system-swift/index.md).
- **`LilyThemes`**: generated `LilyTokens` and themed `.lily` styles.
- **`LilyIdentifiers`**: national identifier inputs and views. So far only England's NHS number.
- **`LilyCore`**: the rules, with no UI (search folding, clinical formatting, identifier validators, label packs), proved
  equal to the web's by shared test vectors. It also builds on Linux, from the monorepo's main branch, not yet in a release.
- **`LilyUIExamples`**: a worked example of every view, and `ExampleCatalog`, a searchable list to host in any app. In
  release 0.3.0 this product does not compile with Swift 6.3 (Xcode 26): the compiler crashes. It is fixed on the monorepo's
  main branch; with 0.3.0, use Swift 6.4 or leave this product out.

## Choose the control first

Read the component's row in [mobile/components-mobile.tsv](../mobile/components-mobile.tsv). `native` means use SwiftUI's own
control (button, toggle, picker, date picker, sheet, alert, navigation): Lily ships none of them. `lily` means there is, or is
meant to be, a `LilyUI` view; check it exists in the README before writing code against it.

## Use

```swift
import LilyCore
import LilyIdentifiers
import LilyThemes
import LilyUI
import SwiftUI

struct RegisterForm: View {
    @Environment(\.colorScheme) private var colorScheme
    @State private var number = ""
    @State private var numberError: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            if let numberError {
                ErrorSummary(title: "There is a problem", problems: [.init(numberError) { /* focus the field */ }])
            }
            Field(label: "NHS number", description: "Ten digits", error: numberError,
                  required: true, requiredLabel: "required") {
                EnglandNationalHealthServiceNumberInput(label: "NHS number", text: $number)
            }
            // Buttons are the platform's: Lily ships none.
            Button("Continue") {
                numberError = validateNhsNumber(number).isValid ? nil : "Enter an NHS number, such as 943 476 5919"
            }
        }
        .lilyTheme(colorScheme == .dark ? .dark : .light)
    }
}
```

- Every word is a `String` parameter, in the app's language. Lily has no default text and looks nothing up in its own bundle.
- Restyle with a style, never a wrapper: `.fieldStyle(MyFieldStyle())`. A style draws the configuration it is given; the
  component keeps the accessibility label, hint, traits and announcements outside it.
- Theme once, near the root, with `.lilyTheme(_:)`. A severity colour is a rail or a border, never text, and never the only cue.
- Dynamic Type, Reduce Motion, contrast and language are the system's. Do not override them.
- Validate an identifier with `LilyCore` (`validateNhsNumber`); the input corrects and remembers nothing.

## Test

What a view says is computed in `LilySemantics` as pure functions, so test those with Swift Testing. Test what an app does
with the views in its own UI tests. In this repository: `swift test` and `./coverage.sh` in the package, or `bin/ci --job swift`
from the root (`--job swift-linux` on Linux).

## Read next

[spec/apple-swift](../spec/apple-swift/index.md) (decisions and plan), [mobile/semantics.tsv](../mobile/semantics.tsv) (ARIA to
SwiftUI) and the package's [AGENTS.md](../lily-design-system-swift/AGENTS.md).
