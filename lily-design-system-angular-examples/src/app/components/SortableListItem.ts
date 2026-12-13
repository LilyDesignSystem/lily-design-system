import { ChangeDetectionStrategy, Component, input, output } from "@angular/core";

/**
 * SortableListItem — one item in a sortable list, with move up and move down buttons.
 *
 * An attribute selector on the native `<li>` (`<li lily-sortable-list-item>`), so no wrapper element sits between
 * the list and its items. Each button emits `moveUp` or `moveDown`; the consumer reorders its list. At an end the
 * button that cannot move is aria-disabled, so it keeps focus, and does nothing. See
 * components/sortable-list-item/AGENTS.md.
 */
@Component({
    selector: "li[lily-sortable-list-item]",
    standalone: true,
    template: `<ng-content />@if (moveFirstLabel()) {<button
            type="button"
            class="sortable-list-item-first"
            [attr.aria-label]="moveFirstLabel()"
            [attr.aria-disabled]="first() ? 'true' : null"
            (click)="move($event, first(), 'first')"
        >{{ moveFirstLabel() }}</button>}<button
            type="button"
            class="sortable-list-item-up"
            [attr.aria-label]="moveUpLabel()"
            [attr.aria-disabled]="first() ? 'true' : null"
            (click)="move($event, first(), 'up')"
        >{{ moveUpLabel() }}</button><button
            type="button"
            class="sortable-list-item-down"
            [attr.aria-label]="moveDownLabel()"
            [attr.aria-disabled]="last() ? 'true' : null"
            (click)="move($event, last(), 'down')"
        >{{ moveDownLabel() }}</button>@if (moveLastLabel()) {<button
            type="button"
            class="sortable-list-item-last"
            [attr.aria-label]="moveLastLabel()"
            [attr.aria-disabled]="last() ? 'true' : null"
            (click)="move($event, last(), 'last')"
        >{{ moveLastLabel() }}</button>}`,
    host: { "[class]": '"sortable-list-item " + className()' },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortableListItem {
    readonly className = input<string>("");
    /** The move-up button's name, naming the item. */
    readonly moveUpLabel = input<string>("");
    /** The move-down button's name, naming the item. */
    readonly moveDownLabel = input<string>("");
    /** The move-to-the-top button's name, such as "Move Milk to the top"; without it there is no such button. */
    readonly moveFirstLabel = input<string>("");
    /** The move-to-the-bottom button's name; without it there is no such button. */
    readonly moveLastLabel = input<string>("");
    /** The item is first: move up is aria-disabled. */
    readonly first = input<boolean>(false);
    /** The item is last: move down is aria-disabled. */
    readonly last = input<boolean>(false);
    /** Move the item up in the consumer's list. */
    readonly moveUp = output<void>();
    /** Move the item down in the consumer's list. */
    readonly moveDown = output<void>();
    /** Move the item to the top of the consumer's list. */
    readonly moveFirst = output<void>();
    /** Move the item to the bottom of the consumer's list. */
    readonly moveLast = output<void>();

    protected move(
        event: MouseEvent,
        end: boolean,
        direction: "up" | "down" | "first" | "last",
    ): void {
        if (end) return;
        if (direction === "up") this.moveUp.emit();
        else if (direction === "down") this.moveDown.emit();
        else if (direction === "first") this.moveFirst.emit();
        else this.moveLast.emit();
        // Keep focus on the pressed button once the consumer's list has re-rendered. A keyed update can move this
        // item's <li>, and Chromium then drops focus to <body>. The microtask runs straight after a synchronous
        // update, so a repeated key press never lands on <body>; the timer covers a render that is scheduled later.
        const button = event.currentTarget as HTMLElement;
        const restore = () => {
            if (button.isConnected && document.activeElement !== button) button.focus();
        };
        queueMicrotask(restore);
        setTimeout(restore, 0);
    }
}
