// The chat parts (components/chat-list, chat-list-item, chat-message, streaming-text, tool-call and its parts, chat-composer):
// a conversation, a reply that arrives in pieces, a record of a tool an AI agent called, and the box a person writes in. The
// same contract as the web catalogs, on compose.foundation. Lily draws, times and animates nothing and has no words here:
// every name, status word and button word is the app's.
//
// StreamingText is announced once, politely, when its reply settles, never while it moves: while streaming it is no live
// region and is read as its label alone (the web's aria-busy), and when it settles it becomes a polite live region read as its
// label and its words, which TalkBack announces. ToolCallError is an assertive live region, as the web's role="alert".
// ChatComposer's button is send, or stop while a reply is coming, disabled (never hidden) when there is nothing to send; a
// hardware keyboard's Enter sends, Shift+Enter breaks the line, and an Enter that confirms an input method's composition does
// nothing. The on-screen keyboard's Enter breaks the line, as in the platform's own messaging apps: the button sends.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.isAltPressed
import androidx.compose.ui.input.key.isCtrlPressed
import androidx.compose.ui.input.key.isMetaPressed
import androidx.compose.ui.input.key.isShiftPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.collapse
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.expand
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.unit.dp

/** What the chat composer's button does now. */
public enum class ChatComposerAction {
    /** Sends the text: there is some, and no reply is coming. */
    Send,

    /** Stops the reply that is coming. */
    Stop,

    /** Nothing: the composer is disabled, or there is nothing to send. The button is shown, disabled. */
    None,
}

/** Where one tool call stands, for the app's styling (the web's `data-status`). Never the only cue: [ToolCallStatus] says it. */
public enum class ToolCallState { Pending, Running, Done, Error }

/** How a [StreamingText] is read: its spoken text and its live region, or none while it streams. */
public data class StreamingSemantics(val description: String, val liveRegion: LiveRegionMode?)

/** The state of the tool call around a composable, for the app's styling; null outside one. */
public val LocalToolCallState: ProvidableCompositionLocal<ToolCallState?> = compositionLocalOf { null }

/** The chat parts' accessibility decisions, as pure functions. */
public object ChatRules {
    /**
     * The composer button's action: disabled does nothing, a coming reply can be stopped, and text that is only spaces and line
     * breaks is nothing to send.
     */
    public fun composerAction(text: String, busy: Boolean, disabled: Boolean): ChatComposerAction = when {
        disabled -> ChatComposerAction.None
        busy -> ChatComposerAction.Stop
        // Use the same whitespace as the browser's String.trim().
        text.all { it == '\uFEFF' || (it.isWhitespace() && it !in '\u001C'..'\u001F') } -> ChatComposerAction.None
        else -> ChatComposerAction.Send
    }

    /** Whether a hardware Enter sends: not with Shift (a line break) or another modifier, and not while composing. */
    public fun returnSends(shift: Boolean, otherModifier: Boolean, composing: Boolean): Boolean =
        !shift && !otherModifier && !composing

    /** Only a settled reply with words gets a polite live region. Otherwise expose just the label. */
    public fun streaming(text: String, streaming: Boolean, label: String?): StreamingSemantics =
        if (streaming || text.isBlank()) StreamingSemantics(LilySemantics.spoken(label).orEmpty(), null)
        else StreamingSemantics(LilySemantics.spoken(label, text).orEmpty(), LiveRegionMode.Polite)
}

/**
 * @param label names the conversation, in the app's language.
 * @param content [ChatListItem]s, oldest first.
 */
@Composable
public fun ChatList(modifier: Modifier = Modifier, label: String? = null, content: @Composable () -> Unit) {
    Column(
        modifier = modifier.semantics {
            isTraversalGroup = true
            label?.let { contentDescription = it }
        },
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) { content() }
}

/**
 * @param current the conversation the person is in, in a list of conversations (the web's `aria-current`): selected.
 * @param content usually a [ChatMessage].
 */
@Composable
public fun ChatListItem(modifier: Modifier = Modifier, current: Boolean = false, content: @Composable () -> Unit) {
    Column(modifier = modifier.semantics { isTraversalGroup = true; if (current) selected = true }) { content() }
}

/**
 * One message, read as one: links and buttons inside it stay reachable.
 *
 * @param label what TalkBack says for the message, when it should differ from its words ("Sam, 10:42: Is it open?").
 * @param content the author, the time and the words, in the app's language.
 */
@Composable
public fun ChatMessage(modifier: Modifier = Modifier, label: String? = null, content: @Composable () -> Unit) {
    Column(
        modifier = modifier.semantics(mergeDescendants = true) { label?.let { contentDescription = it } },
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) { content() }
}

/**
 * @param text the reply so far.
 * @param streaming true while pieces are still arriving; when it turns false the reply is announced, once.
 * @param label what TalkBack calls the reply, before its words.
 */
@Composable
public fun StreamingText(text: String, modifier: Modifier = Modifier, streaming: Boolean = false, label: String? = null) {
    val read = ChatRules.streaming(text, streaming, label)
    BasicText(
        text,
        style = LocalLilyTextStyles.current.body,
        modifier = modifier.clearAndSetSemantics {
            contentDescription = read.description
            read.liveRegion?.let { liveRegion = it }
        },
    )
}

/**
 * A tool call as a disclosure: its summary is a 48dp toggle with expand and collapse actions.
 *
 * @param open whether the body shows; the app's, closed to start with. Open it when the call fails.
 * @param onOpenChange called with the new value when the summary is pressed.
 * @param state pending, running, done or error, for the app's styling ([LocalToolCallState]).
 * @param summary a [ToolCallName] and a [ToolCallStatus].
 * @param content a [ToolCallInput], a [ToolCallOutput] or a [ToolCallError].
 */
@Composable
public fun ToolCall(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    state: ToolCallState? = null,
    summary: @Composable () -> Unit,
    content: @Composable () -> Unit,
) {
    CompositionLocalProvider(LocalToolCallState provides state) {
        Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .defaultMinSize(minHeight = LilyMinimumTouchTarget)
                    .clickable(role = Role.Button) { onOpenChange(!open) }
                    .semantics(mergeDescendants = true) {
                        if (open) collapse { onOpenChange(false); true } else expand { onOpenChange(true); true }
                    },
            ) { summary() }
            if (open) content()
        }
    }
}

/** @param name the tool's name, as the agent calls it. */
@Composable
public fun ToolCallName(name: String, modifier: Modifier = Modifier) {
    BasicText(name, style = LocalLilyTextStyles.current.body.copy(fontFamily = FontFamily.Monospace), modifier = modifier)
}

/**
 * @param text the status in the app's words ("Failed").
 * @param state the same status as a value, for the app's styling.
 */
@Composable
public fun ToolCallStatus(text: String, modifier: Modifier = Modifier, state: ToolCallState? = null) {
    CompositionLocalProvider(LocalToolCallState provides (state ?: LocalToolCallState.current)) {
        BasicText(text, style = LocalLilyTextStyles.current.body, modifier = modifier)
    }
}

/** The arguments the tool was called with: a group named by [label] when there is one. */
@Composable
public fun ToolCallInput(modifier: Modifier = Modifier, label: String? = null, content: @Composable () -> Unit) {
    ToolCallPart(modifier, label, content)
}

/** What the tool returned: a group named by [label] when there is one. */
@Composable
public fun ToolCallOutput(modifier: Modifier = Modifier, label: String? = null, content: @Composable () -> Unit) {
    ToolCallPart(modifier, label, content)
}

@Composable
private fun ToolCallPart(modifier: Modifier, label: String?, content: @Composable () -> Unit) {
    Column(
        modifier = modifier.semantics { if (label != null) { isTraversalGroup = true; contentDescription = label } },
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        if (label != null) BasicText(label, style = LocalLilyTextStyles.current.small, modifier = Modifier.clearAndSetSemantics {})
        content()
    }
}

/** @param message what went wrong, in the app's language; an assertive live region, announced when it appears. */
@Composable
public fun ToolCallError(message: String, modifier: Modifier = Modifier) {
    LilyAlert(message = message, modifier = modifier, kind = AlertKind.Error, politeness = Politeness.Assertive)
}

/**
 * @param label names the text box, in the app's language.
 * @param sendLabel the button's word to send.
 * @param stopLabel the button's word to stop a reply that is coming.
 * @param value the message; Lily never clears it (do that in [onSend]).
 * @param onValueChange called with the new text.
 * @param onSend called with the text when there is some to send.
 * @param onStop called when the person stops the reply.
 * @param placeholder shown while the box is empty.
 * @param minRows the box grows with its lines from this, at least 1,
 * @param maxRows to this, at least [minRows].
 * @param busy a reply is coming; the button stops it.
 * @param disabled the box and the button take no input.
 * @param accessory shown before the box: attachments, a model menu.
 */
@Composable
public fun ChatComposer(
    label: String,
    sendLabel: String,
    stopLabel: String,
    value: String,
    onValueChange: (String) -> Unit,
    onSend: (String) -> Unit,
    modifier: Modifier = Modifier,
    onStop: () -> Unit = {},
    placeholder: String? = null,
    minRows: Int = 1,
    maxRows: Int = 8,
    busy: Boolean = false,
    disabled: Boolean = false,
    accessory: (@Composable () -> Unit)? = null,
) {
    require(minRows >= 1) { "ChatComposer: minRows must be at least 1, not $minRows" }
    require(maxRows >= minRows) { "ChatComposer: maxRows ($maxRows) must be at least minRows ($minRows)" }
    val styles = LocalLilyTextStyles.current
    // The field keeps its own selection and composition; the app's value wins when it changes from outside.
    var field by remember { mutableStateOf(TextFieldValue(value)) }
    if (field.text != value) field = TextFieldValue(value)
    val action = ChatRules.composerAction(value, busy, disabled)
    val press = {
        when (action) {
            ChatComposerAction.Send -> onSend(value)
            ChatComposerAction.Stop -> onStop()
            ChatComposerAction.None -> Unit
        }
    }
    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.Bottom,
    ) {
        accessory?.invoke()
        Column(modifier = Modifier.weight(1f)) {
            if (placeholder != null && value.isEmpty()) {
                BasicText(placeholder, style = styles.small, modifier = Modifier.clearAndSetSemantics {})
            }
            BasicTextField(
                value = field,
                onValueChange = { next ->
                    field = next
                    if (next.text != value) onValueChange(next.text)
                },
                enabled = !disabled,
                minLines = minRows,
                maxLines = maxRows,
                textStyle = styles.body,
                modifier = Modifier
                    .defaultMinSize(minHeight = LilyMinimumTouchTarget)
                    .then(LocalLilyDecoration.current.field())
                    .onPreviewKeyEvent { event ->
                        if (event.key != Key.Enter && event.key != Key.NumPadEnter) return@onPreviewKeyEvent false
                        val other = event.isCtrlPressed || event.isAltPressed || event.isMetaPressed
                        if (!ChatRules.returnSends(event.isShiftPressed, other, composing = field.composition != null)) {
                            return@onPreviewKeyEvent false
                        }
                        if (event.type == KeyEventType.KeyDown &&
                            action == ChatComposerAction.Send &&
                            event.nativeKeyEvent.repeatCount == 0
                        ) {
                            onSend(value)
                        }
                        true
                    }
                    .semantics { contentDescription = label },
            )
        }
        BasicText(
            if (busy) stopLabel else sendLabel,
            style = styles.strong,
            modifier = Modifier
                .defaultMinSize(minHeight = LilyMinimumTouchTarget, minWidth = LilyMinimumTouchTarget)
                .clickable(enabled = action != ChatComposerAction.None, role = Role.Button) { press() },
        )
    }
}
