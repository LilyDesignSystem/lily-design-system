// The chat parts (components/chat-list, chat-list-item, chat-message, streaming-text, tool-call and its parts, chat-composer):
// a conversation, a reply that arrives in pieces, a record of a tool an AI agent called, and the box a person writes in. The
// same contract as the web catalogs, on the platform's own controls. Lily draws, times and animates nothing and has no words
// here: every name, status word and button word is the app's.
//
// StreamingText is announced once, politely, when its reply settles, never while it moves (AGENTS/accessibility.md, Animated
// text). ToolCallError is announced assertively when it appears, as the web's role="alert". ChatComposer's button is send,
// or stop while a reply is coming, disabled (never hidden) when there is nothing to send; a hardware keyboard's Return sends
// and Shift+Return breaks the line. The on-screen keyboard's Return breaks the line, as in the platform's own messaging apps:
// the button sends.

import LilyCore
import SwiftUI

/// What the chat composer's button does now.
public enum ChatComposerAction: Sendable, Equatable {
    /// Sends the text: there is some, and no reply is coming.
    case send
    /// Stops the reply that is coming.
    case stop
    /// Nothing: the composer is disabled, or there is nothing to send. The button is shown, disabled.
    case none
}

/// Where one tool call stands, for the app's styling (the web's `data-status`). Never the only cue: `ToolCallStatus` says it.
public enum ToolCallState: String, Sendable, CaseIterable {
    case pending, running, done, error
}

extension LilySemantics {
    /// The composer button's action: disabled does nothing, a coming reply can be stopped, and text that is only spaces and
    /// line breaks is nothing to send.
    public static func chatComposerAction(text: String, busy: Bool, disabled: Bool) -> ChatComposerAction {
        if disabled { return .none }
        if busy { return .stop }
        return text.trimmingCharacters(in: webWhitespace).isEmpty ? .none : .send
    }

    /// Whether a hardware Return sends: not with Shift (a line break) or another modifier, and not while an input method is
    /// composing (the Return confirms the composition).
    public static func chatComposerReturnSends(shift: Bool, otherModifier: Bool, composing: Bool) -> Bool {
        !shift && !otherModifier && !composing
    }

    /// Keep a stable VoiceOver label while the reply changes. Include the whole reply once it settles.
    public static func streamingLabel(label: String?, text: String, streaming: Bool) -> String {
        spoken(label, streaming ? nil : text) ?? ""
    }

    /// The announcement when a streamed reply changes: the whole text, politely, once, when it stops streaming; nothing while
    /// it moves, nothing for a reply that was never streaming, nothing for an empty one.
    public static func streamingAnnouncement(wasStreaming: Bool, isStreaming: Bool, text: String) -> AttributedString? {
        guard wasStreaming, !isStreaming else { return nil }
        return announcement(heading: nil, message: text, politeness: .polite)
    }
}

public struct ChatList<Content: View>: View {
    private let label: String?
    private let content: Content

    /// - Parameters:
    ///   - label: names the conversation, in the app's language.
    ///   - content: ChatListItems, oldest first.
    public init(label: String? = nil, @ViewBuilder content: () -> Content) {
        self.label = label
        self.content = content()
    }

    public var body: some View {
        let list = VStack(alignment: .leading, spacing: 12) { content }.accessibilityElement(children: .contain)
        if let label { list.accessibilityLabel(Text(verbatim: label)) } else { list }
    }
}

public struct ChatListItem<Content: View>: View {
    private let current: Bool
    private let content: Content

    /// - Parameters:
    ///   - current: the conversation the person is in, in a list of conversations (the web's `aria-current`): selected.
    ///   - content: usually a ChatMessage.
    public init(current: Bool = false, @ViewBuilder content: () -> Content) {
        self.current = current
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) { content }
            .accessibilityElement(children: .contain)
            .accessibilityAddTraits(current ? .isSelected : [])
    }
}

public struct ChatMessage<Content: View>: View {
    private let label: String?
    private let content: Content

    /// - Parameters:
    ///   - label: what VoiceOver says for the message, when it should differ from its words ("Sam, 10:42: Is it open?").
    ///   - content: the author, the time and the words, in the app's language.
    public init(label: String? = nil, @ViewBuilder content: () -> Content) {
        self.label = label
        self.content = content()
    }

    public var body: some View {
        // One element, read as one message; links and buttons inside it stay reachable as its actions.
        let message = VStack(alignment: .leading, spacing: 4) { content }
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .combine)
        if let label { message.accessibilityLabel(Text(verbatim: label)) } else { message }
    }
}

public struct StreamingText: View {
    private let text: String
    private let streaming: Bool
    private let label: String?

    /// - Parameters:
    ///   - text: the reply so far.
    ///   - streaming: true while pieces are still arriving; when it turns false the whole text is announced, once.
    ///   - label: what VoiceOver calls the reply, before its words.
    public init(_ text: String, streaming: Bool = false, label: String? = nil) {
        self.text = text
        self.streaming = streaming
        self.label = label
    }

    public var body: some View {
        Text(verbatim: text)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(Text(verbatim: LilySemantics.streamingLabel(label: label, text: text, streaming: streaming)))
            .onChange(of: streaming) { was, now in
                LilySemantics.announce(LilySemantics.streamingAnnouncement(wasStreaming: was, isStreaming: now, text: text))
            }
    }
}

private struct ToolCallStateKey: EnvironmentKey {
    static let defaultValue: ToolCallState? = nil
}

extension EnvironmentValues {
    /// The state of the tool call around a view, for the app's styling.
    public var lilyToolCallState: ToolCallState? {
        get { self[ToolCallStateKey.self] }
        set { self[ToolCallStateKey.self] = newValue }
    }
}

public struct ToolCall<Summary: View, Content: View>: View {
    private let state: ToolCallState?
    @Binding private var isExpanded: Bool
    private let summary: Summary
    private let content: Content

    /// - Parameters:
    ///   - state: pending, running, done or error, for the app's styling (`lilyToolCallState` in the environment).
    ///   - isExpanded: whether the body shows; the app's, closed to start with. Open it when the call fails.
    ///   - summary: a ToolCallName and a ToolCallStatus.
    ///   - content: a ToolCallInput, a ToolCallOutput or a ToolCallError.
    public init(
        state: ToolCallState? = nil, isExpanded: Binding<Bool>, @ViewBuilder summary: () -> Summary,
        @ViewBuilder content: () -> Content
    ) {
        self.state = state
        self._isExpanded = isExpanded
        self.summary = summary()
        self.content = content()
    }

    public var body: some View {
        DisclosureGroup(isExpanded: $isExpanded) {
            VStack(alignment: .leading, spacing: 8) { content }
        } label: {
            HStack(spacing: 8) { summary }.frame(minHeight: 44, alignment: .leading)
        }
        .environment(\.lilyToolCallState, state)
    }
}

public struct ToolCallName: View {
    private let name: String

    /// - Parameter name: the tool's name, as the agent calls it.
    public init(_ name: String) { self.name = name }

    public var body: some View { Text(verbatim: name).monospaced() }
}

public struct ToolCallStatus: View {
    private let text: String
    private let state: ToolCallState?

    /// - Parameters:
    ///   - text: the status in the app's words ("Failed").
    ///   - state: the same status as a value, for the app's styling.
    public init(_ text: String, state: ToolCallState? = nil) {
        self.text = text
        self.state = state
    }

    public var body: some View {
        Text(verbatim: text).environment(\.lilyToolCallState, state)
    }
}

/// The arguments a tool was called with (ToolCallInput) or what it returned (ToolCallOutput): a group named by `label`.
public struct ToolCallInput<Content: View>: View {
    private let label: String?
    private let content: Content

    public init(label: String? = nil, @ViewBuilder content: () -> Content) {
        self.label = label
        self.content = content()
    }

    public var body: some View { ToolCallPart(label: label, content: content) }
}

public struct ToolCallOutput<Content: View>: View {
    private let label: String?
    private let content: Content

    public init(label: String? = nil, @ViewBuilder content: () -> Content) {
        self.label = label
        self.content = content()
    }

    public var body: some View { ToolCallPart(label: label, content: content) }
}

private struct ToolCallPart<Content: View>: View {
    let label: String?
    let content: Content

    var body: some View {
        if let label {
            VStack(alignment: .leading, spacing: 4) {
                Text(verbatim: label).font(.footnote).accessibilityHidden(true)
                content
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(Text(verbatim: label))
        } else {
            VStack(alignment: .leading, spacing: 4) { content }
        }
    }
}

public struct ToolCallError: View {
    private let message: String

    /// - Parameter message: what went wrong, in the app's language; announced when it appears and when it changes.
    public init(_ message: String) { self.message = message }

    public var body: some View {
        LilyAlert(kind: .error, message: message, politeness: .assertive)
    }
}

public struct ChatComposer<Accessory: View>: View {
    private let label: String
    private let sendLabel: String
    private let stopLabel: String
    @Binding private var text: String
    private let placeholder: String?
    private let minRows: Int
    private let maxRows: Int
    private let busy: Bool
    private let disabled: Bool
    private let onSend: (String) -> Void
    private let onStop: () -> Void
    private let accessory: Accessory

    /// - Parameters:
    ///   - label: names the text box, in the app's language.
    ///   - sendLabel, stopLabel: the button's word to send, and to stop a reply that is coming.
    ///   - text: the message; Lily never clears it (do that in `onSend`).
    ///   - placeholder: shown while the box is empty.
    ///   - minRows, maxRows: the box grows with its lines between these; at least 1, and `maxRows` at least `minRows`.
    ///   - busy: a reply is coming; the button stops it.
    ///   - disabled: the box and the button take no input.
    ///   - onSend: called with the text when there is some to send.
    ///   - onStop: called when the person stops the reply.
    ///   - accessory: shown before the box: attachments, a model menu.
    public init(
        label: String, sendLabel: String, stopLabel: String, text: Binding<String>, placeholder: String? = nil,
        minRows: Int = 1, maxRows: Int = 8, busy: Bool = false, disabled: Bool = false,
        onSend: @escaping (String) -> Void, onStop: @escaping () -> Void = {},
        @ViewBuilder accessory: () -> Accessory
    ) {
        precondition(minRows >= 1, "ChatComposer: minRows must be at least 1")
        precondition(maxRows >= minRows, "ChatComposer: maxRows must be at least minRows")
        self.label = label
        self.sendLabel = sendLabel
        self.stopLabel = stopLabel
        self._text = text
        self.placeholder = placeholder
        self.minRows = minRows
        self.maxRows = maxRows
        self.busy = busy
        self.disabled = disabled
        self.onSend = onSend
        self.onStop = onStop
        self.accessory = accessory()
    }

    private var action: ChatComposerAction {
        LilySemantics.chatComposerAction(text: text, busy: busy, disabled: disabled)
    }

    // Return belongs to the draft. Only the explicit Stop button can cancel a reply.
    func pressReturn() {
        if action == .send { onSend(text) }
    }

    func press() {
        switch action {
        case .send: onSend(text)
        case .stop: onStop()
        case .none: break
        }
    }

    public var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            accessory
            TextField(text: $text, prompt: placeholder.map { Text(verbatim: $0) }, axis: .vertical) {
                Text(verbatim: label)
            }
            .lineLimit(minRows...maxRows)
            .disabled(disabled)
            .accessibilityLabel(Text(verbatim: label))
            .onKeyPress(.return, phases: .down) { press in
                let other = !press.modifiers.subtracting([.shift, .capsLock, .numericPad]).isEmpty
                guard LilySemantics.chatComposerReturnSends(
                    shift: press.modifiers.contains(.shift), otherModifier: other, composing: false)
                else { return .ignored }
                self.pressReturn()
                return .handled
            }
            Button(action: press) {
                Text(verbatim: busy ? stopLabel : sendLabel).frame(minWidth: 44, minHeight: 44)
            }
            .disabled(action == .none)
        }
    }
}

extension ChatComposer where Accessory == EmptyView {
    public init(
        label: String, sendLabel: String, stopLabel: String, text: Binding<String>, placeholder: String? = nil,
        minRows: Int = 1, maxRows: Int = 8, busy: Bool = false, disabled: Bool = false,
        onSend: @escaping (String) -> Void, onStop: @escaping () -> Void = {}
    ) {
        self.init(
            label: label, sendLabel: sendLabel, stopLabel: stopLabel, text: text, placeholder: placeholder, minRows: minRows,
            maxRows: maxRows, busy: busy, disabled: disabled, onSend: onSend, onStop: onStop
        ) { EmptyView() }
    }
}
