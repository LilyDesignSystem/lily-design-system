// The accessibility decisions of the lily-compose components, as pure functions (spec/android-kotlin, Testing). The
// composables apply them with Modifier.semantics; Robolectric tests read the resulting semantics tree.
package io.github.lilydesignsystem.compose

import androidx.compose.ui.semantics.LiveRegionMode

/** How urgently a message is announced: the mobile form of `aria-live` (mobile/semantics.tsv). */
public enum class Politeness {
    /** Interrupts: `role="alert"`. Use only where the web uses it. */
    Assertive,

    /** Waits for current speech: `role="status"`. */
    Polite,

    /** Not announced. */
    Off,
}

public object LilySemantics {
    /**
     * Joins consumer-supplied pieces of spoken text with a line break, which TalkBack reads as a pause in every language. Lily
     * adds no words or punctuation of its own. Whitespace-only and empty pieces are dropped; nothing left is `null`.
     */
    public fun spoken(vararg pieces: String?): String? =
        pieces.filterNotNull().filter { it.isNotBlank() }.takeIf { it.isNotEmpty() }?.joinToString("\n")

    /** The rail's fold button's spoken name: the collapse words while expanded, the expand words while compact. */
    public fun railToggleLabel(expanded: Boolean, expandLabel: String, collapseLabel: String): String =
        if (expanded) collapseLabel else expandLabel

    /** A rail link's state description: the consumer's word for "current page" when it is the current one, else null. */
    public fun railLinkState(current: Boolean, currentLabel: String?): String? =
        if (current && !currentLabel.isNullOrBlank()) currentLabel else null

    /** A field's spoken name: its label, then its description, then the consumer's word for "required" when it is required. */
    public fun fieldDescription(label: String, description: String?, required: Boolean, requiredLabel: String?): String =
        spoken(label, description, if (required) requiredLabel else null) ?: label

    /** A badge's spoken name: the label when given, else the visible text. */
    public fun badgeLabel(text: String, label: String?): String =
        if (label.isNullOrBlank()) text.ifBlank { "" } else label

    /** A tag's spoken name: the text then the label, or, when live, the label alone (its text is the state). */
    public fun tagLabel(text: String, label: String, live: Boolean): String =
        if (live && label.isNotBlank()) label else spoken(text, label).orEmpty()

    /** The live region for a politeness, or `null` for [Politeness.Off]. */
    public fun liveRegion(politeness: Politeness): LiveRegionMode? = when (politeness) {
        Politeness.Assertive -> LiveRegionMode.Assertive
        Politeness.Polite -> LiveRegionMode.Polite
        Politeness.Off -> null
    }
}
