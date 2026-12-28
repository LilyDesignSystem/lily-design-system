---
name: lily-design-system-kotlin-skill
description: Explains how to use Lily Design System in a Jetpack Compose app on Android - the Gradle modules (lily-core, lily-compose, lily-compose-themes, lily-compose-examples), which web component has a Material or platform control and which has a Lily composable, theming with tokens, national identifier inputs and validators, and testing. Use when someone asks how to use Lily in Kotlin, Android or Jetpack Compose, which composable matches a Lily component, how to theme one, or how to validate an NHS number in Kotlin.
license: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
---

# Lily Design System™ — Kotlin and Jetpack Compose

[`lily-design-system-kotlin`](../lily-design-system-kotlin/) is early and **unreleased**: nothing is on Maven Central yet. It
needs Kotlin 2.4, `minSdk` 24, compileSdk 37.2 and JVM 17 bytecode. To use it, build it from the monorepo
(`./gradlew publishToMavenLocal`, then `mavenLocal()` and `com.lilydesignsystem:lily-compose:0.1.0`).

## Modules

- **`lily-compose`**: the composables, on `compose.foundation` and `compose.ui` only, never Material. It includes the
  national identifier input and view (so far only England's NHS number). The list is in the
  [README](../lily-design-system-kotlin/index.md).
- **`lily-compose-themes`**: generated `LilyTokens` and `LilyTheme(tokens) { … }`.
- **`lily-core`**: the rules, with no Android dependency (search folding, clinical formatting, identifier validators),
  proved equal to the web's by shared test vectors.
- **`lily-compose-examples`**: a worked example of every composable, and `ExampleCatalog`. `lily-compose-examples-app` is
  an app that hosts it.

## Choose the control first

Read the component's row in [mobile/components-mobile.tsv](../mobile/components-mobile.tsv). `native` means use Material 3's
or the platform's control (button, switch, checkbox, slider, date picker, sheet, navigation): Lily ships none of them. `lily`
means there is, or is meant to be, a composable; check it exists in the README before writing code against it.

## Use

```kotlin
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import io.github.lilydesignsystem.compose.EnglandNationalHealthServiceNumberInput
import io.github.lilydesignsystem.compose.ErrorSummary
import io.github.lilydesignsystem.compose.Field
import io.github.lilydesignsystem.compose.Problem
import io.github.lilydesignsystem.compose.themes.LilyTheme
import io.github.lilydesignsystem.compose.themes.LilyTokens
import io.github.lilydesignsystem.core.IdentifierResult
import io.github.lilydesignsystem.core.validateNhsNumber

@Composable
fun RegisterForm(button: @Composable (String, () -> Unit) -> Unit) {
    var number by remember { mutableStateOf("") }
    var numberError by remember { mutableStateOf<String?>(null) }
    LilyTheme(if (isSystemInDarkTheme()) LilyTokens.dark else LilyTokens.light) {
        Column {
            numberError?.let {
                ErrorSummary(title = "There is a problem", problems = listOf(Problem(it) { /* focus the field */ }))
            }
            Field(label = "NHS number", description = "Ten digits", error = numberError,
                  required = true, requiredLabel = "required") { fieldModifier ->
                EnglandNationalHealthServiceNumberInput(label = "NHS number", value = number,
                    onValueChange = { number = it }, modifier = fieldModifier, error = numberError)
            }
            // Buttons are the app's (Material 3's, say): Lily ships none.
            button("Continue") {
                numberError = if (validateNhsNumber(number) == IdentifierResult.Valid) null
                    else "Enter an NHS number, such as 943 476 5919"
            }
        }
    }
}
```

- Every word is a `String` parameter, in the app's language. Lily has no default text and no string resources.
- `Field` hands its control a `Modifier` carrying the spoken name and the error: apply it to the control.
- Text styles come from `LocalLilyTextStyles`, so the user's font scale applies unchanged.
- A theme decorates after each component's semantics, so it cannot change what TalkBack reads. A severity colour is a rail
  or a border, never text, and never the only cue.
- Validate an identifier with `lily-core` (`validateNhsNumber`); the input corrects and remembers nothing.

## Test

Read the semantics tree in a Robolectric Compose test, as this repository does. Here: `./gradlew build koverVerify` in the
package, or `bin/ci --job kotlin` from the root. `lily-compose-examples-app` has an Accessibility Test Framework run that
needs an emulator.

## Read next

[spec/android-kotlin](../spec/android-kotlin/index.md) (decisions and plan), [mobile/semantics.tsv](../mobile/semantics.tsv)
(ARIA to Compose) and the package's [AGENTS.md](../lily-design-system-kotlin/AGENTS.md).
