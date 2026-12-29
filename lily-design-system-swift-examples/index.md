# Lily Design System™: Swift examples

The iOS and iPadOS example app: the searchable catalog of every `LilyUI` component (from `LilyUIExamples`), themed with
`LilyThemes` and light or dark with the system. The mobile form of the web example apps. Status: **early** (tasks.md P44-T5).

## Run

Open `LilyExamples.xcodeproj` in Xcode 27 or later and run the `LilyExamples` scheme, or from the command line:

```sh
xcodebuild -project LilyExamples.xcodeproj -scheme LilyExamples -destination 'generic/platform=iOS Simulator' build
xcodebuild -project LilyExamples.xcodeproj -scheme LilyExamples \
    -destination 'platform=iOS Simulator,name=iPhone 17 Pro' test
```

The project depends on the package beside it, `../lily-design-system-swift`, as a local package, so it always runs the
code in this monorepo.

## Tests

`LilyExamplesUITests` runs `performAccessibilityAudit` on the catalog, and on every component's detail screen at the default
text size and at the largest accessibility size. On iOS 26.1 and 27.2 simulators the catalog audit reports
possible clipping in the system search field at larger text sizes (P44-T5). The original prompt was fully visible
at `accessibility3` and `accessibility5` on both simulators. The automated finding remains open.
Existing contrast exclusions are documented in `AccessibilityAuditTests.isIgnored`. The list may only shrink.

The [clinical transition tests](../spec/healthcare-ui/transitions.md) use a debug-only host. XCTest reads the shared
steps from its own bundle and sends only the inputs to the app. The test advances one mounted view per scenario,
checks its accessibility tree and observation style fields, and operates the reason picker and dismiss button.
To run just these tests, add `-only-testing:LilyExamplesUITests/ClinicalTransitionTests` to the simulator test command.
Regenerate the fixture from the repository root with `bin/generate-clinical-transitions`.

## Project file

`LilyExamples.xcodeproj/project.pbxproj` uses Xcode 16's synchronized folders, so adding a Swift file to `LilyExamples/` or
`LilyExamplesUITests/` needs no project change. It was written by hand, not by a generator; keep it small.

---

Lily™ and Lily Design System™ are trademarks.
