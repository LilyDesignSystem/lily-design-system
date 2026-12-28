// What a call that names only what it must gets: the defaults are part of each rule.
package io.github.lilydesignsystem.core

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class DefaultsTest {
    @Test fun aKeyWithNoModifierIsNeitherUndoNorRedo() {
        assertNull(historyKey("z"))
        assertEquals(HistoryKey.UNDO, historyKey("z", control = true))
    }

    @Test fun anEnteredInErrorValueIsWithheldUnlessTheHistoryViewAsks() {
        assertTrue(ObservationRules.withholds(ObservationStatus.EnteredInError, "Entered in error"))
        assertFalse(ObservationRules.withholds(ObservationStatus.Final, null))
    }

    // An e with a combining acute accent between two spaces: three graphemes, kept as written.
    @Test fun textIsMeasuredInGraphemesUntrimmedAndWithoutALimit() {
        assertEquals(3, textLength(" é "))
        assertEquals(TextLength(3, null), measureText(" é "))
    }
}
