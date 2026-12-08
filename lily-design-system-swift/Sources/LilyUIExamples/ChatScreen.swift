// The chat screen (tasks.md P22-T29): the native form of the web apps' /chat-interface page, on the same scripted content.
// Nothing is sent anywhere. The conversation is a ChatList of ChatMessages; an earlier tool call failed and says so in words,
// with its error announced; a reply streams in word by word inside StreamingText, announced once when it settles; and the
// ChatComposer sends and becomes Stop while a reply streams. Stopping keeps what had arrived and says it was stopped.

import LilyUI
import SwiftUI

/// The scripted conversation the chat screen draws: every rule here is tested without a clock.
@MainActor @Observable public final class ChatConversationModel {
    public enum Author: String, Sendable { case you, assistant }

    public struct Message: Identifiable, Equatable, Sendable {
        public let id: Int
        public let author: Author
        public let text: String
        public let stopped: Bool
    }

    /// The scripted replies, used in turn. A real service supplies its own; this screen invents nothing about the question.
    public static let replies = [
        "This is a scripted example, so I cannot look anything up. In a real service, my answer would arrive here a few words at a time, and a screen reader would hear it once, when it is complete.",
        "Still scripted. You can stop a reply while it streams: the words that have arrived stay, and the message says it was stopped.",
        "One more scripted reply. Press Shift and Return for a new line on a keyboard; Return on its own sends it.",
    ]

    public private(set) var messages: [Message] = [
        Message(id: 1, author: .you, text: "When does the Riverside pharmacy (invented) open on Saturday?", stopped: false),
        Message(
            id: 2, author: .assistant,
            text: "I tried to check the pharmacy's opening hours, but the opening-hours service did not answer, so I cannot tell you. Please call the pharmacy, or try again later.",
            stopped: false),
    ]
    public var draft = ""
    public private(set) var streaming = false
    public private(set) var streamed = ""
    private var words: [String] = []
    private var replyIndex = 0
    private var nextId = 3

    public init() {}

    /// Sends the person's words (trimmed) and starts the next scripted reply.
    public func send(_ text: String) {
        messages.append(Message(id: nextId, author: .you, text: text.trimmingCharacters(in: .whitespacesAndNewlines), stopped: false))
        nextId += 1
        draft = ""
        // Each word keeps the space after it, so the reply so far reads as the web page's does.
        var pieces: [String] = []
        for piece in Self.replies[replyIndex % Self.replies.count].split(separator: " ", omittingEmptySubsequences: false) {
            pieces.append(String(piece) + " ")
        }
        if let last = pieces.popLast() { pieces.append(String(last.dropLast())) }
        words = pieces
        replyIndex += 1
        streamed = ""
        streaming = true
    }

    /// Adds the next word; at the end, settles the reply. Returns whether the reply is still streaming.
    @discardableResult public func step() -> Bool {
        guard streaming else { return false }
        guard !words.isEmpty else {
            finish(stopped: false)
            return false
        }
        streamed += words.removeFirst()
        return true
    }

    /// Ends the reply with what has arrived; `stopped` says the person stopped it.
    public func finish(stopped: Bool) {
        guard streaming else { return }
        words = []
        messages.append(Message(id: nextId, author: .assistant, text: streamed, stopped: stopped))
        nextId += 1
        streamed = ""
        streaming = false
    }
}

public struct ChatInterfaceScreen: View {
    @State private var model = ChatConversationModel()
    @State private var toolCallOpen = true
    @State private var stream: Task<Void, Never>?
    private static let wordDelay = Duration.milliseconds(120)

    public init() {}

    private func author(_ author: ChatConversationModel.Author) -> String {
        author == .you ? "You" : "Assistant (scripted)"
    }

    private func start(_ text: String) {
        model.send(text)
        stream?.cancel()
        stream = Task { @MainActor in
            while !Task.isCancelled {
                try? await Task.sleep(for: Self.wordDelay)
                if Task.isCancelled || !model.step() { break }
            }
        }
    }

    private func stop() {
        stream?.cancel()
        model.finish(stopped: true)
    }

    public var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    Text("A scripted conversation with an invented assistant. Nothing you type is sent anywhere, and the replies are fixed text.")
                    ChatList(label: "Messages") {
                        ForEach(model.messages) { message in
                            ChatListItem {
                                ChatMessage {
                                    Text(verbatim: author(message.author)).font(.headline).accessibilityAddTraits(.isHeader)
                                    if message.id == 2 {
                                        // The tool call that failed, before the reply that explains it.
                                        ToolCall(state: .error, isExpanded: $toolCallOpen) {
                                            ToolCallName("opening_hours")
                                            ToolCallStatus("Failed", state: .error)
                                        } content: {
                                            ToolCallInput(label: "Input") {
                                                Text(verbatim: "{ \"place\": \"Riverside pharmacy\", \"day\": \"Saturday\" }").monospaced()
                                            }
                                            ToolCallError("The opening-hours service did not answer within 10 seconds.")
                                        }
                                    }
                                    Text(verbatim: message.text)
                                    if message.stopped { Text("Stopped before the reply was complete.").italic() }
                                }
                            }
                        }
                        if model.streaming {
                            ChatListItem(current: true) {
                                ChatMessage {
                                    Text(verbatim: author(.assistant)).font(.headline).accessibilityAddTraits(.isHeader)
                                    StreamingText(model.streamed, streaming: model.streaming, label: "Reply")
                                }
                            }
                        }
                    }
                }
                .padding()
            }
            ChatComposer(
                label: "Message", sendLabel: "Send", stopLabel: "Stop", text: $model.draft, busy: model.streaming,
                onSend: start, onStop: stop
            )
            .padding()
        }
        .onDisappear { stream?.cancel() }
        .navigationTitle("Chat interface")
    }
}
