// RailNav and RailLink (components/rail-nav, components/rail-link): a named navigation rail that folds to icons and expands
// again, and one destination in it. The fold button is the same element expanded and compact, so VoiceOver focus stays on it.
// A compact link keeps its full label as its accessible name; the icon and the visible copy of the label are not read twice.
// `aria-current` is `isSelected` with the consumer's word as the value. Lily has no routing, breakpoint or storage: the app owns
// `expanded`, and opens a link's destination. On iOS a compact rail reveals no label (there is no hover); use the expanded rail.

import SwiftUI

extension LilySemantics {
    /// The fold button's spoken name: the collapse words while expanded, the expand words while compact.
    public static func railToggleLabel(expanded: Bool, expandLabel: String, collapseLabel: String)
        -> String
    {
        expanded ? collapseLabel : expandLabel
    }

    /// A rail link's accessibility value: the consumer's word for "current page" when it is the current one, else `nil`.
    public static func railLinkValue(current: Bool, currentLabel: String?) -> String? {
        guard current, let currentLabel, !currentLabel.isEmpty else { return nil }
        return currentLabel
    }
}

private struct RailExpandedKey: EnvironmentKey {
    static let defaultValue = true
}

extension EnvironmentValues {
    /// Whether the enclosing `RailNav` is expanded; `true` outside one.
    public var railExpanded: Bool {
        get { self[RailExpandedKey.self] }
        set { self[RailExpandedKey.self] = newValue }
    }
}

public struct RailNav<Icon: View, Content: View>: View {
    private let label: String
    private let expandLabel: String
    private let collapseLabel: String
    private let collapsible: Bool
    @Binding private var expanded: Bool
    private let icon: Icon
    private let content: Content

    /// - Parameters:
    ///   - label: names the rail as a group, in the app's language.
    ///   - expanded: the app's to read and set.
    ///   - collapsible: `false` shows no fold button, for a rail inside a drawer.
    ///   - expandLabel: the fold button's words while compact. Required: Lily has no default words.
    ///   - collapseLabel: the fold button's words while expanded.
    ///   - icon: the fold button's decorative icon.
    ///   - content: the rail links.
    public init(
        label: String, expanded: Binding<Bool>, collapsible: Bool = true, expandLabel: String,
        collapseLabel: String,
        @ViewBuilder icon: () -> Icon, @ViewBuilder content: () -> Content
    ) {
        self.label = label
        self._expanded = expanded
        self.collapsible = collapsible
        self.expandLabel = expandLabel
        self.collapseLabel = collapseLabel
        self.icon = icon()
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            if collapsible {
                Button {
                    expanded.toggle()
                } label: {
                    HStack {
                        icon.accessibilityHidden(true)
                        if expanded { Text(collapseLabel) }
                    }
                    .frame(minWidth: 44, minHeight: 44)
                }
                .accessibilityLabel(
                    LilySemantics.railToggleLabel(
                        expanded: expanded, expandLabel: expandLabel, collapseLabel: collapseLabel))
            }
            content.environment(\.railExpanded, expanded)
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }
}

extension RailNav where Icon == EmptyView {
    public init(
        label: String, expanded: Binding<Bool>, collapsible: Bool = true, expandLabel: String,
        collapseLabel: String,
        @ViewBuilder content: () -> Content
    ) {
        self.init(
            label: label, expanded: expanded, collapsible: collapsible, expandLabel: expandLabel,
            collapseLabel: collapseLabel,
            icon: { EmptyView() }, content: content)
    }
}

public struct RailLink<Icon: View>: View {
    @Environment(\.railExpanded) private var expanded
    private let label: String
    private let destination: URL
    private let current: Bool
    private let currentLabel: String?
    private let initials: String?
    private let icon: Icon

    /// - Parameters:
    ///   - label: the destination's full name; it stays the accessible name in both states.
    ///   - destination: where the link goes.
    ///   - current: this is the current page.
    ///   - currentLabel: the app's words for "current page", spoken as the value when `current`.
    ///   - initials: shown as the icon when there is none, decorative.
    ///   - icon: decorative.
    public init(
        label: String, destination: URL, current: Bool = false, currentLabel: String? = nil,
        initials: String? = nil,
        @ViewBuilder icon: () -> Icon
    ) {
        self.label = label
        self.destination = destination
        self.current = current
        self.currentLabel = currentLabel
        self.initials = initials
        self.icon = icon()
    }

    public var body: some View {
        Link(destination: destination) {
            HStack {
                Group {
                    if Icon.self == EmptyView.self, let initials { Text(initials) } else { icon }
                }
                .accessibilityHidden(true)
                if expanded { Text(label) }
            }
            .frame(minWidth: 44, minHeight: 44)
        }
        .accessibilityLabel(label)
        .accessibilityValue(
            LilySemantics.railLinkValue(current: current, currentLabel: currentLabel) ?? ""
        )
        .accessibilityAddTraits(current ? .isSelected : [])
        .help(label)
    }
}

extension RailLink where Icon == EmptyView {
    public init(
        label: String, destination: URL, current: Bool = false, currentLabel: String? = nil,
        initials: String? = nil
    ) {
        self.init(
            label: label, destination: destination, current: current, currentLabel: currentLabel,
            initials: initials,
            icon: { EmptyView() })
    }
}
