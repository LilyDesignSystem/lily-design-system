<script lang="ts">
    // SortableListItem component
    //
    // one item in a sortable list, with move up and move down buttons. Each button reports the move; the consumer reorders its list. At an end the button that cannot move
    // is aria-disabled, so it keeps focus, and does nothing. See components/sortable-list-item/AGENTS.md.

    import type { Snippet } from "svelte";

    let {
        class: className = "",
        moveUpLabel,
        moveDownLabel,
        first = false,
        last = false,
        onMoveUp = undefined,
        onMoveDown = undefined,
        children,
        ...restProps
    }: {
        /** The move-up button's name, naming the item. */
        moveUpLabel: string;
        /** The move-down button's name, naming the item. */
        moveDownLabel: string;
        /** The item is first: move up is aria-disabled. */
        first?: boolean;
        /** The item is last: move down is aria-disabled. */
        last?: boolean;
        /** Move the item up in the consumer's list. */
        onMoveUp?: () => void;
        /** Move the item down in the consumer's list. */
        onMoveDown?: () => void;
        /** The item's content. */
        children: Snippet;
        [key: string]: unknown;
    } = $props();

    // Keep focus on the pressed button once the consumer's list has re-rendered. A keyed update can move this item's
    // <li>, and Chromium then drops focus to <body>. The microtask runs straight after the framework's own update, so a
    // repeated key press never lands on <body>; the timer covers a render that is scheduled later.
    function keepFocus(button: HTMLElement): void {
        const restore = () => {
            if (button.isConnected && document.activeElement !== button) button.focus();
        };
        queueMicrotask(restore);
        setTimeout(restore, 0);
    }

    function move(event: MouseEvent, end: boolean, report: (() => void) | undefined): void {
        if (end) return;
        report?.();
        keepFocus(event.currentTarget as HTMLElement);
    }
</script>

<!-- SortableListItem.svelte -->
<li
    class={`sortable-list-item ${className}`}
    {...restProps}
>
    {@render children?.()}
    <button
        type="button"
        class="sortable-list-item-up"
        aria-label={moveUpLabel}
        aria-disabled={first ? "true" : undefined}
        onclick={(event) => move(event, first, onMoveUp)}>{moveUpLabel}</button
    >
    <button
        type="button"
        class="sortable-list-item-down"
        aria-label={moveDownLabel}
        aria-disabled={last ? "true" : undefined}
        onclick={(event) => move(event, last, onMoveDown)}>{moveDownLabel}</button
    >
</li>
