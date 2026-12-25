// The chat parts' contract (spec/android-kotlin, Testing), read from the semantics tree TalkBack reads, under Robolectric.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.pressKey
import androidx.compose.ui.test.requestFocus
import androidx.compose.ui.test.withKeyDown
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ChatComposeTest {
    @get:Rule val rule = createComposeRule()

    private fun hasLiveRegion(mode: LiveRegionMode) = SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, mode)
    private val hasNoLiveRegion = SemanticsMatcher.keyNotDefined(SemanticsProperties.LiveRegion)
    private val isSelected = SemanticsMatcher.expectValue(SemanticsProperties.Selected, true)
    private val canExpand = SemanticsMatcher.keyIsDefined(SemanticsActions.Expand)
    private val canCollapse = SemanticsMatcher.keyIsDefined(SemanticsActions.Collapse)

    @Test fun composerSendsTextStopsAReplyAndOtherwiseDoesNothing() {
        assertEquals(ChatComposerAction.Send, ChatRules.composerAction("Is it open?", busy = false, disabled = false))
        assertEquals(ChatComposerAction.None, ChatRules.composerAction("\uFEFF \u00A0", busy = false, disabled = false))
        assertEquals(ChatComposerAction.Send, ChatRules.composerAction("\u001C", busy = false, disabled = false))
        assertEquals(ChatComposerAction.Send, ChatRules.composerAction("\uFEFFhello\uFEFF", busy = false, disabled = false))
        assertEquals(ChatComposerAction.None, ChatRules.composerAction(" \n\t", busy = false, disabled = false))
        assertEquals(ChatComposerAction.Stop, ChatRules.composerAction("", busy = true, disabled = false))
        assertEquals(ChatComposerAction.None, ChatRules.composerAction("Is it open?", busy = false, disabled = true))
        assertEquals(ChatComposerAction.None, ChatRules.composerAction("", busy = true, disabled = true))
        assertTrue(ChatRules.returnSends(shift = false, otherModifier = false, composing = false))
        assertFalse(ChatRules.returnSends(shift = true, otherModifier = false, composing = false))
        assertFalse(ChatRules.returnSends(shift = false, otherModifier = true, composing = false))
        assertFalse(ChatRules.returnSends(shift = false, otherModifier = false, composing = true))
    }

    @Test fun streamingTextIsQuietWhileItMovesAndAPoliteLiveRegionWhenItSettles() {
        var streaming by mutableStateOf(true)
        var text by mutableStateOf("Open")
        rule.setContent { StreamingText(text, streaming = streaming, label = "Assistant") }
        rule.onNodeWithContentDescription("Assistant").assert(hasNoLiveRegion)
        text = "Open until 18:00."
        rule.waitForIdle()
        rule.onNodeWithContentDescription("Assistant").assert(hasNoLiveRegion)
        streaming = false
        rule.waitForIdle()
        rule.onNodeWithContentDescription("Assistant\nOpen until 18:00.").assert(hasLiveRegion(LiveRegionMode.Polite))
    }

    @Test fun blankRepliesAndRestartedStreamsDoNotAnnounceTheLabelOrPartialWords() {
        var streaming by mutableStateOf(false)
        var text by mutableStateOf(" \n\u3000")
        rule.setContent { StreamingText(text, streaming = streaming, label = "Assistant") }
        rule.onNodeWithContentDescription("Assistant").assert(hasNoLiveRegion)
        text = "  営業中  "
        rule.waitForIdle()
        rule.onNodeWithContentDescription("Assistant\n  営業中  ").assert(hasLiveRegion(LiveRegionMode.Polite))
        streaming = true
        rule.waitForIdle()
        rule.onNodeWithContentDescription("Assistant").assert(hasNoLiveRegion)
        assertEquals("", ChatRules.streaming("Partial", true, "\u3000").description)
        assertEquals(null, ChatRules.streaming("", false, null).liveRegion)
    }

    @Test fun conversationPartsCarryTheirNamesAndTheCurrentItemIsSelected() {
        rule.setContent {
            ChatList(label = "Conversation") {
                ChatListItem(current = true) {
                    ChatMessage(label = "Sam, 10:42: Is the clinic open?") { BasicText("Sam"); BasicText("Is the clinic open?") }
                }
                ChatListItem { ChatMessage { BasicText("Yes") } }
            }
        }
        rule.onNodeWithContentDescription("Conversation").assertExists()
        rule.onNodeWithContentDescription("Sam, 10:42: Is the clinic open?").assertExists()
        rule.onNode(isSelected).assertExists()
    }

    @Test fun toolCallIsADisclosureAndItsErrorIsAssertive() {
        var open by mutableStateOf(false)
        rule.setContent {
            ToolCall(open = open, onOpenChange = { open = it }, state = ToolCallState.Error, summary = {
                ToolCallName("opening_hours")
                ToolCallStatus("Failed", state = ToolCallState.Error)
            }) {
                ToolCallInput(label = "Input") { BasicText("{\"clinic\": \"Riverside\"}") }
                ToolCallOutput { BasicText("none") }
                ToolCallError("The tool timed out.")
            }
        }
        rule.onNodeWithText("The tool timed out.").assertDoesNotExist()
        rule.onNode(canExpand).performSemanticsAction(SemanticsActions.Expand)
        rule.waitForIdle()
        assertTrue(open)
        rule.onNode(canCollapse).assertExists()
        rule.onNodeWithContentDescription("The tool timed out.").assert(hasLiveRegion(LiveRegionMode.Assertive))
        rule.onNodeWithContentDescription("Input").assertExists()
        rule.onNode(canCollapse).performClick()
        rule.waitForIdle()
        assertFalse(open)
    }

    @Test fun composerButtonSendsStopsAndIsDisabledNotHidden() {
        val sent = mutableListOf<String>()
        var stops = 0
        var value by mutableStateOf("")
        var busy by mutableStateOf(false)
        var disabled by mutableStateOf(false)
        rule.setContent {
            ChatComposer(
                label = "Message", sendLabel = "Send", stopLabel = "Stop", value = value, onValueChange = { value = it },
                onSend = { sent += it }, onStop = { stops++ }, placeholder = "Ask about a clinic", busy = busy, disabled = disabled,
            )
        }
        rule.onNodeWithText("Send").assertIsNotEnabled()
        value = "Is it open?"
        rule.waitForIdle()
        rule.onNodeWithText("Send").assertIsEnabled().performClick()
        assertEquals(listOf("Is it open?"), sent)
        busy = true
        rule.waitForIdle()
        rule.onNodeWithText("Stop").assertIsEnabled().performClick()
        assertEquals(1, stops)
        disabled = true
        rule.waitForIdle()
        rule.onNodeWithText("Stop").assertIsNotEnabled()
        rule.onNodeWithContentDescription("Message").assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Disabled))
    }

    @Test fun hardwareEnterSendsAndShiftEnterDoesNot() {
        val sent = mutableListOf<String>()
        rule.setContent {
            ChatComposer(label = "Message", sendLabel = "Send", stopLabel = "Stop", value = "Is it open?", onValueChange = {},
                onSend = { sent += it })
        }
        val box = rule.onNode(hasSetTextAction())
        box.requestFocus()
        box.performKeyInput { withKeyDown(Key.ShiftLeft) { pressKey(Key.Enter) } }
        assertEquals(emptyList<String>(), sent)
        // Hold through the repeat delay. A single key press sends only one message.
        box.performKeyInput { withKeyDown(Key.Enter) { advanceEventTime(750) } }
        assertEquals(listOf("Is it open?"), sent)
    }

    @Test fun returnNeverStopsAReplyAndTheButtonStillCan() {
        val sent = mutableListOf<String>()
        var stops = 0
        var busy by mutableStateOf(true)
        rule.setContent {
            ChatComposer(
                label = "Message", sendLabel = "Send", stopLabel = "Stop", value = "Next",
                onValueChange = {}, onSend = { sent += it }, busy = busy, onStop = { stops++ },
            )
        }
        val box = rule.onNode(hasSetTextAction())
        box.requestFocus()
        box.performKeyInput { pressKey(Key.Enter); pressKey(Key.NumPadEnter) }
        assertEquals(emptyList<String>(), sent)
        assertEquals(0, stops)
        rule.onNodeWithText("Stop").performClick()
        assertEquals(1, stops)
        rule.runOnIdle { busy = false }
        box.requestFocus()
        box.performKeyInput { pressKey(Key.NumPadEnter) }
        assertEquals(listOf("Next"), sent)
        assertEquals(1, stops)
    }

    @Test fun composerRefusesRowsOutOfOrder() {
        val problem = assertThrows(IllegalArgumentException::class.java) {
            rule.setContent {
                ChatComposer(label = "Message", sendLabel = "Send", stopLabel = "Stop", value = "", onValueChange = {},
                    onSend = {}, minRows = 3, maxRows = 2)
            }
        }
        assertTrue(problem.message.orEmpty().contains("maxRows"))
    }
}
