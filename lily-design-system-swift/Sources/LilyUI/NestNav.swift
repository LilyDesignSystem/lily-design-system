// NestNav, NestList, NestListItem, NestButton and NestBackButton (components/nest-nav and its parts): one level of a
// hierarchy shown at a time, with a way back. The same contract as the web catalogs' shared controller (shared/nest-nav.ts):
// only the deepest open level is shown, the rows on the way to it are not, and focus moves only after a press: into the
// opened level (its back button), or back to the button that opened it. A change of `path` from outside moves no focus. A
// path naming a row that is not there shows the deepest level that is, and is kept: the row may arrive later.
//
// Lily has no words, Escape, history or animation here: the app names the levels and the back buttons, puts the
// navigation in a sheet or a sidebar if it wants one, and can animate on a change of `path`. A row that opens a level has a
// `value`, its name in the path. Put a NestBackButton first in every level below the top: focus goes to it when the level
// opens.

import SwiftUI

/// Where a row of a nest level stands against the open path.
public enum NestRowState: Sendable, Equatable {
    /// Its level is the one shown.
    case shown
    /// It holds the next open level: only that level is drawn, not the row's own button or words.
    case onTheWay
    /// Another row holds the next open level, or the row's level is not open.
    case hidden
}

extension LilySemantics {
    /// The path to show: the longest start of `path` whose rows exist. Each row is named by the values from the top down to
    /// it, as `known` lists them.
    public static func nestShownPath(_ path: [String], known: Set<[String]>) -> [String] {
        var shown: [String] = []
        for value in path {
            let next = shown + [value]
            guard known.contains(next) else { break }
            shown = next
        }
        return shown
    }

    /// A row's state: `level` names its level (the values from the top down to it), `value` the row, `path` the shown path.
    public static func nestRowState(level: [String], value: String?, path: [String]) -> NestRowState {
        if path == level { return .shown }
        if let value, path.count > level.count, path.starts(with: level), path[level.count] == value {
            return .onTheWay
        }
        return .hidden
    }

    /// Whether a level is open: shown, or on the way to the one shown.
    public static func nestLevelOpen(level: [String], path: [String]) -> Bool {
        path.starts(with: level)
    }

    // Keep ordinary keys stable. Escape both control characters and distinguish an empty row from the root.
    private static func nestKey(_ level: [String]) -> String {
        level.map { value in
            value.isEmpty ? "\u{1E}0" : value
                .replacingOccurrences(of: "\u{1E}", with: "\u{1E}e")
                .replacingOccurrences(of: "\u{1F}", with: "\u{1E}s")
        }.joined(separator: "\u{1F}")
    }

    /// The focus key of a level's back button, which takes focus when the level opens.
    public static func nestBackFocus(level: [String]) -> String {
        "back\u{1F}" + nestKey(level)
    }

    /// The focus key of the button that opens a level, which takes focus when the person goes back from it.
    public static func nestOpenFocus(level: [String]) -> String {
        "open\u{1F}" + nestKey(level)
    }
}

/// Each press creates a new request. Re-entering a level from the app must not replay it.
@MainActor final class NestFocus: Equatable {
    private var key: String?

    init(key: String) { self.key = key }

    nonisolated static func == (lhs: NestFocus, rhs: NestFocus) -> Bool { lhs === rhs }

    func take(_ target: String) -> Bool {
        guard key == target else { return false }
        key = nil
        return true
    }
}

/// What a nest part needs from its NestNav: the shown path, its level, its row, and a way to change the path.
struct NestContext: Sendable {
    var path: [String] = []
    var level: [String] = []
    var row: [String]? = nil
    var focus: NestFocus? = nil
    var go: @MainActor @Sendable (_ path: [String], _ focus: String) -> Void = { _, _ in }
}

private struct NestContextKey: EnvironmentKey {
    static let defaultValue = NestContext()
}

extension EnvironmentValues {
    var nest: NestContext {
        get { self[NestContextKey.self] }
        set { self[NestContextKey.self] = newValue }
    }
}

/// The rows that exist, each named by the values from the top down to it.
private struct NestRowsKey: PreferenceKey {
    static let defaultValue: Set<[String]> = []
    static func reduce(value: inout Set<[String]>, nextValue: () -> Set<[String]>) {
        value.formUnion(nextValue())
    }
}

public struct NestNav<Content: View>: View {
    private let label: String
    @Binding private var path: [String]
    private let content: Content
    @State private var known: Set<[String]> = []
    @State private var focus: NestFocus?

    /// - Parameters:
    ///   - label: names the navigation as a group, in the app's language.
    ///   - path: the open rows' values, top level first; the app's to read and set. Setting it moves no focus.
    ///   - content: the top-level NestList.
    public init(label: String, path: Binding<[String]>, @ViewBuilder content: () -> Content) {
        self.label = label
        self._path = path
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) { content }
            .environment(
                \.nest,
                NestContext(
                    path: LilySemantics.nestShownPath(path, known: known), level: [], row: nil, focus: focus,
                    go: { next, key in
                        path = next
                        focus = NestFocus(key: key)
                    })
            )
            .onPreferenceChange(NestRowsKey.self) { rows in known = rows }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(label)
    }
}

public struct NestList<Content: View>: View {
    @Environment(\.nest) private var nest
    private let label: String?
    private let content: Content

    /// - Parameters:
    ///   - label: names this level, in the app's language; optional for the top level.
    ///   - content: the rows: NestListItems.
    public init(label: String? = nil, @ViewBuilder content: () -> Content) {
        self.label = label
        self.content = content()
    }

    public var body: some View {
        let level = nest.row ?? []
        if LilySemantics.nestLevelOpen(level: level, path: nest.path) {
            let rows = VStack(alignment: .leading, spacing: 0) { content }
                .environment(\.nest, NestContext(path: nest.path, level: level, row: nil, focus: nest.focus, go: nest.go))
            if let label, nest.path == level {
                rows.accessibilityElement(children: .contain).accessibilityLabel(label)
            } else {
                rows
            }
        }
    }
}

public struct NestListItem<Content: View>: View {
    @Environment(\.nest) private var nest
    private let value: String?
    private let content: Content

    /// - Parameters:
    ///   - value: the row's name in the path. Required for a row that opens a level.
    ///   - content: a link, a NestBackButton, or a NestButton and the NestList it opens.
    public init(value: String? = nil, @ViewBuilder content: () -> Content) {
        self.value = value
        self.content = content()
    }

    public var body: some View {
        let row = value.map { nest.level + [$0] }
        let known: Set<[String]> = row.map { [$0] } ?? []
        switch LilySemantics.nestRowState(level: nest.level, value: value, path: nest.path) {
        case .shown, .onTheWay:
            VStack(alignment: .leading, spacing: 0) { content }
                .environment(\.nest, NestContext(path: nest.path, level: nest.level, row: row, focus: nest.focus, go: nest.go))
                .preference(key: NestRowsKey.self, value: known)
        case .hidden:
            // Drawn as nothing, but still known, so a path through it can be shown.
            Color.clear.frame(width: 0, height: 0).accessibilityHidden(true)
                .preference(key: NestRowsKey.self, value: known)
        }
    }
}

/// Focus for a nest button: the screen reader's and the keyboard's, when a press asks for this one.
private struct NestFocusable: ViewModifier {
    let key: String
    let focus: NestFocus?
    @AccessibilityFocusState private var spoken: Bool
    @FocusState private var typed: Bool

    func body(content: Content) -> some View {
        content
            .accessibilityFocused($spoken)
            .focused($typed)
            .onChange(of: focus, initial: true) { _, focus in
                guard focus?.take(key) == true else { return }
                spoken = true
                typed = true
            }
    }
}

public struct NestButton<Label: View>: View {
    @Environment(\.nest) private var nest
    private let label: Label

    /// - Parameter label: the button's words, which name the level it opens.
    public init(@ViewBuilder label: () -> Label) {
        self.label = label()
    }

    public var body: some View {
        // Drawn only while its row's level is the one shown; on the way to a deeper level the row shows only that level.
        if let row = nest.row, nest.path == nest.level {
            Button {
                nest.go(row, LilySemantics.nestBackFocus(level: row))
            } label: {
                label.frame(minHeight: 44, alignment: .leading)
            }
            .modifier(NestFocusable(key: LilySemantics.nestOpenFocus(level: row), focus: nest.focus))
        }
    }
}

extension NestButton where Label == Text {
    /// - Parameter title: the button's words, which name the level it opens.
    public init(_ title: String) {
        self.init { Text(verbatim: title) }
    }
}

public struct NestBackButton<Label: View>: View {
    @Environment(\.nest) private var nest
    private let accessibilityName: String?
    private let label: Label

    /// - Parameters:
    ///   - label: the spoken name, when the visible words do not say where it goes ("Back to all services").
    ///   - content: the visible words.
    public init(label: String? = nil, @ViewBuilder content: () -> Label) {
        self.accessibilityName = label
        self.label = content()
    }

    public var body: some View {
        // Shown in its level when that level is the one shown; never in the top level.
        if !nest.level.isEmpty, nest.path == nest.level {
            let button = Button {
                nest.go(Array(nest.level.dropLast()), LilySemantics.nestOpenFocus(level: nest.level))
            } label: {
                label.frame(minHeight: 44, alignment: .leading)
            }
            .modifier(NestFocusable(key: LilySemantics.nestBackFocus(level: nest.level), focus: nest.focus))
            if let accessibilityName {
                button.accessibilityLabel(accessibilityName)
            } else {
                button
            }
        }
    }
}

extension NestBackButton where Label == Text {
    /// - Parameters:
    ///   - title: the visible words.
    ///   - label: the spoken name, when the visible words do not say where it goes.
    public init(_ title: String, label: String? = nil) {
        self.init(label: label) { Text(verbatim: title) }
    }
}
