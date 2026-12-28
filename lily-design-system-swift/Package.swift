// swift-tools-version: 6.0
// Lily Design System for Apple platforms (spec/apple-swift, tasks.md Phase 44). One package, several products, no third-party
// runtime dependency. LilyCore is pure Swift (no UI); LilyUI is SwiftUI components with style protocols.
import PackageDescription

var products: [Product] = [
    .library(name: "LilyCore", targets: ["LilyCore"]),
]
var targets: [Target] = [
    .target(name: "LilyCore", resources: [.copy("LabelPacks")]),
    .testTarget(name: "LilyCoreTests", dependencies: ["LilyCore"], resources: [.copy("vectors")]),
]

// Everything else is SwiftUI, which Linux does not have: there the package is LilyCore alone (tasks.md P44-T2).
#if !os(Linux)
products += [
    .library(name: "LilyUI", targets: ["LilyUI"]),
    .library(name: "LilyUIExamples", targets: ["LilyUIExamples"]),
    .library(name: "LilyThemes", targets: ["LilyThemes"]),
    .library(name: "LilyIdentifiers", targets: ["LilyIdentifiers"]),
]
targets += [
    .target(name: "LilyUI", dependencies: ["LilyCore"]),
    .target(name: "LilyUIExamples", dependencies: ["LilyUI", "LilyCore"]),
    .target(name: "LilyThemes", dependencies: ["LilyUI"]),
    .target(name: "LilyIdentifiers", dependencies: ["LilyCore"]),
    .testTarget(name: "LilyUITests", dependencies: ["LilyUI", "LilyCore"]),
    .testTarget(name: "LilyUIExamplesTests", dependencies: ["LilyUIExamples"]),
    .testTarget(name: "LilyThemesTests", dependencies: ["LilyThemes", "LilyUI"]),
    .testTarget(name: "LilyIdentifiersTests", dependencies: ["LilyIdentifiers", "LilyCore"]),
]
#endif

let package = Package(
    name: "LilyDesignSystem",
    defaultLocalization: "en",
    platforms: [.iOS(.v18), .macOS(.v15)],
    products: products,
    targets: targets,
    swiftLanguageModes: [.v6]
)
