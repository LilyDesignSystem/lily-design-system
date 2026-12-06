// RailNav and RailLink (components/rail-nav, components/rail-link): a named navigation rail that folds to icons and expands
// again, and one destination in it. The fold button is the same node expanded and compact, so TalkBack focus stays on it. A
// compact link keeps its full label as its content description; the icon is not read twice. `aria-current` is `selected` with
// the consumer's words as the state description. No routing, breakpoint or storage: the app owns `expanded` and the click.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription

/** Whether the enclosing [RailNav] is expanded; true outside one. */
public val LocalRailExpanded: androidx.compose.runtime.ProvidableCompositionLocal<Boolean> = compositionLocalOf { true }

/**
 * @param label names the rail as a group, in the app's language.
 * @param expanded the app's to read and set.
 * @param onExpandedChange called when the fold button is pressed, with the new value.
 * @param expandLabel the fold button's words while compact. Required: Lily has no default words.
 * @param collapseLabel the fold button's words while expanded.
 * @param collapsible false shows no fold button, for a rail inside a drawer.
 * @param icon the fold button's decorative icon.
 * @param content the rail links.
 */
@Composable
public fun RailNav(
    label: String,
    expanded: Boolean,
    onExpandedChange: (Boolean) -> Unit,
    expandLabel: String,
    collapseLabel: String,
    modifier: Modifier = Modifier,
    collapsible: Boolean = true,
    icon: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
) {
    Column(modifier = modifier.semantics { isTraversalGroup = true; contentDescription = label }) {
        if (collapsible) {
            Row(
                modifier = Modifier
                    .defaultMinSize(minHeight = LilyMinimumTouchTarget, minWidth = LilyMinimumTouchTarget)
                    .clickable(role = Role.Button) { onExpandedChange(!expanded) }
                    .semantics { contentDescription = LilySemantics.railToggleLabel(expanded, expandLabel, collapseLabel) },
            ) {
                if (icon != null) Row(modifier = Modifier.clearAndSetSemantics {}) { icon() }
                if (expanded) BasicText(collapseLabel, modifier = Modifier.clearAndSetSemantics {})
            }
        }
        CompositionLocalProvider(LocalRailExpanded provides expanded) { content() }
    }
}

/**
 * @param label the destination's full name; it stays the spoken name in both states.
 * @param onClick the app opens the destination.
 * @param current this is the current page.
 * @param currentLabel the app's words for "current page", the state description when [current].
 * @param initials shown as the icon when there is none, decorative.
 * @param icon decorative.
 */
@Composable
public fun RailLink(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    current: Boolean = false,
    currentLabel: String? = null,
    initials: String? = null,
    icon: (@Composable () -> Unit)? = null,
) {
    val expanded = LocalRailExpanded.current
    Row(
        modifier = modifier
            .defaultMinSize(minHeight = LilyMinimumTouchTarget, minWidth = LilyMinimumTouchTarget)
            .clickable(role = Role.Button, onClick = onClick)
            .semantics {
                contentDescription = label
                selected = current
                LilySemantics.railLinkState(current, currentLabel)?.let { stateDescription = it }
            },
    ) {
        Row(modifier = Modifier.clearAndSetSemantics {}) {
            if (icon != null) icon() else if (initials != null) BasicText(initials)
        }
        if (expanded) BasicText(label, modifier = Modifier.clearAndSetSemantics {})
    }
}
