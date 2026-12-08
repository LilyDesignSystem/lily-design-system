// The chat screen (tasks.md P22-T29): the native form of the web apps' /chat-interface page, on the same scripted content, as in
// the Swift examples. Nothing is sent anywhere. An earlier tool call failed and says so in words, with its error announced; a
// reply streams in word by word inside StreamingText, announced once when it settles; and the ChatComposer sends and becomes
// Stop while a reply streams. Stopping keeps what had arrived and says it was stopped.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.unit.dp
import io.github.lilydesignsystem.compose.ChatComposer
import io.github.lilydesignsystem.compose.ChatList
import io.github.lilydesignsystem.compose.ChatListItem
import io.github.lilydesignsystem.compose.ChatMessage
import io.github.lilydesignsystem.compose.StreamingText
import io.github.lilydesignsystem.compose.ToolCall
import io.github.lilydesignsystem.compose.ToolCallError
import io.github.lilydesignsystem.compose.ToolCallInput
import io.github.lilydesignsystem.compose.ToolCallName
import io.github.lilydesignsystem.compose.ToolCallState
import io.github.lilydesignsystem.compose.ToolCallStatus
import kotlinx.coroutines.delay

/** The scripted conversation the chat screen draws: every rule here is tested without a clock. */
public class ChatConversationModel {
    public enum class Author { You, Assistant }

    public data class Message(val id: Int, val author: Author, val text: String, val stopped: Boolean = false)

    public companion object {
        /** The scripted replies, used in turn. A real service supplies its own; this screen invents nothing about the question. */
        public val replies: List<String> = listOf(
            "This is a scripted example, so I cannot look anything up. In a real service, my answer would arrive here a few words at a time, and a screen reader would hear it once, when it is complete.",
            "Still scripted. You can stop a reply while it streams: the words that have arrived stay, and the message says it was stopped.",
            "One more scripted reply. Press Shift and Enter for a new line on a keyboard; Enter on its own sends it.",
        )
    }

    public val messages: MutableList<Message> = mutableStateListOf(
        Message(1, Author.You, "When does the Riverside pharmacy (invented) open on Saturday?"),
        Message(
            2, Author.Assistant,
            "I tried to check the pharmacy's opening hours, but the opening-hours service did not answer, so I cannot tell you. Please call the pharmacy, or try again later.",
        ),
    )
    public var draft: String by mutableStateOf("")
    public var streaming: Boolean by mutableStateOf(false)
        private set
    public var streamed: String by mutableStateOf("")
        private set
    private var words = ArrayDeque<String>()
    private var replyIndex = 0
    private var nextId = 3

    /** Sends the person's words (trimmed) and starts the next scripted reply. */
    public fun send(text: String) {
        messages += Message(nextId++, Author.You, text.trim())
        draft = ""
        val pieces = replies[replyIndex++ % replies.size].split(" ")
        // Each word keeps the space after it, so the reply so far reads as the web page's does.
        words = ArrayDeque(pieces.mapIndexed { i, w -> if (i < pieces.lastIndex) "$w " else w })
        streamed = ""
        streaming = true
    }

    /** Adds the next word; at the end, settles the reply. Returns whether the reply is still streaming. */
    public fun step(): Boolean {
        if (!streaming) return false
        val word = words.removeFirstOrNull() ?: run { finish(stopped = false); return false }
        streamed += word
        return true
    }

    /** Ends the reply with what has arrived; [stopped] says the person stopped it. */
    public fun finish(stopped: Boolean) {
        if (!streaming) return
        words.clear()
        messages += Message(nextId++, Author.Assistant, streamed, stopped)
        streamed = ""
        streaming = false
    }
}

private const val WORD_DELAY_MS = 120L

@Composable
public fun ChatInterfaceScreen(model: ChatConversationModel = remember { ChatConversationModel() }) {
    var toolCallOpen by remember { mutableStateOf(true) }
    // One stream per reply: a new reply or Stop ends the old one.
    var replies by remember { mutableIntStateOf(0) }
    LaunchedEffect(replies) {
        while (model.streaming) {
            delay(WORD_DELAY_MS)
            if (!model.step()) break
        }
    }
    val author = { a: ChatConversationModel.Author -> if (a == ChatConversationModel.Author.You) "You" else "Assistant (scripted)" }
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(Modifier.weight(1f, fill = false).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            BasicText("A scripted conversation with an invented assistant. Nothing you type is sent anywhere, and the replies are fixed text.")
            ChatList(label = "Messages") {
                model.messages.forEach { message ->
                    ChatListItem {
                        ChatMessage {
                            BasicText(author(message.author), Modifier.semantics { heading() })
                            if (message.id == 2) {
                                // The tool call that failed, before the reply that explains it.
                                ToolCall(toolCallOpen, { toolCallOpen = it }, state = ToolCallState.Error, summary = {
                                    ToolCallName("opening_hours")
                                    ToolCallStatus("Failed", state = ToolCallState.Error)
                                }) {
                                    ToolCallInput(label = "Input") {
                                        BasicText("{ \"place\": \"Riverside pharmacy\", \"day\": \"Saturday\" }", style = TextStyle(fontFamily = FontFamily.Monospace))
                                    }
                                    ToolCallError("The opening-hours service did not answer within 10 seconds.")
                                }
                            }
                            BasicText(message.text)
                            if (message.stopped) BasicText("Stopped before the reply was complete.", style = TextStyle(fontStyle = FontStyle.Italic))
                        }
                    }
                }
                if (model.streaming) {
                    ChatListItem(current = true) {
                        ChatMessage {
                            BasicText(author(ChatConversationModel.Author.Assistant), Modifier.semantics { heading() })
                            StreamingText(model.streamed, streaming = model.streaming, label = "Reply")
                        }
                    }
                }
            }
        }
        ChatComposer(
            label = "Message", sendLabel = "Send", stopLabel = "Stop", value = model.draft, onValueChange = { model.draft = it },
            onSend = { model.send(it); replies++ }, onStop = { model.finish(stopped = true); replies++ }, busy = model.streaming,
            modifier = Modifier.fillMaxWidth(),
        )
    }
}
