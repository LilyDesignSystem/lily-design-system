// The iOS and iPadOS example app (tasks.md P44-T5): the catalog of every LilyUI component and the composed example pages, themed with LilyThemes and light
// or dark with the system. The words are the app's (English demo content through the parameters an app localises).

import LilyThemes
import LilyUIExamples
import SwiftUI

@main
struct LilyExamplesApp: App {
    var body: some Scene {
        WindowGroup {
            #if DEBUG
            if let input = ProcessInfo.processInfo.environment["LILY_CLINICAL_STEPS"] {
                ClinicalTransitionHost(input: input)
            } else {
                CatalogScreen()
            }
            #else
            CatalogScreen()
            #endif
        }
    }
}

struct CatalogScreen: View {
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        TabView {
            Tab("Components", systemImage: "square.grid.2x2") {
                ExampleCatalog(title: "Components", searchPrompt: "Search components")
            }
            Tab("Pages", systemImage: "doc.text") {
                ScreenCatalog(title: "Pages")
            }
        }
        .lilyTheme(colorScheme == .dark ? .dark : .light)
    }
}
