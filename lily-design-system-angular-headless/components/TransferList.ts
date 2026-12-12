import { ChangeDetectionStrategy, Component, input } from "@angular/core";

// Focus after a move (tasks.md P75-T6). A consumer's move button marked data-transfer-to="target" or "source" keeps focus
// while it still has work. When the move leaves it disabled, aria-disabled or gone, focus would fall to the page, so it
// follows the items into that list: its listbox, else its first focusable element.
function followMove(root: HTMLElement, event: Event): void {
    const button = (event.target as Element | null)?.closest?.(
        "[data-transfer-to]",
    ) as HTMLElement | null;
    if (!button || !root.contains(button)) return;
    const side = button.getAttribute("data-transfer-to") === "source" ? "source" : "target";
    setTimeout(() => {
        const done =
            !button.isConnected ||
            (button as HTMLButtonElement).disabled ||
            button.getAttribute("aria-disabled") === "true";
        if (!done) return;
        const active = document.activeElement;
        if (active && active !== document.body && active !== button && root.contains(active))
            return;
        const list = root.querySelector(`.transfer-list-${side}`);
        const next = list?.querySelector<HTMLElement>(
            '[role="listbox"], [tabindex="0"], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
        );
        next?.focus();
    }, 0);
}

/**
 * TransferList — a dual-list control for moving items between an available and a selected list
 *
 * Headless Angular component. A labelled `role="group"` `<div>` holding a labelled source
 * `<section>`, a `transfer-list-actions` `<div>` and a labelled target `<section>`. The
 * consumer supplies the two lists (`<ul source role="listbox">…`, `<ul target …>`) and the
 * move buttons (`<button actions>`), and owns their state and keys. Unlike Svelte, the
 * actions wrapper is rendered even when empty: Angular cannot see whether projected
 * content was given. Ships zero CSS.
 */
@Component({
    selector: "lily-transfer-list",
    standalone: true,
    template: `<div class="transfer-list {{ className() }}" role="group" [attr.aria-label]="label()" (click)="onClick($event)">
        <section class="transfer-list-source" [attr.aria-label]="sourceLabel()"><ng-content select="[source]" /></section>
        <div class="transfer-list-actions"><ng-content select="[actions]" /></div>
        <section class="transfer-list-target" [attr.aria-label]="targetLabel()"><ng-content select="[target]" /></section>
    </div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferList {
    /** Accessible name for the group (required). */
    readonly label = input.required<string>();
    /** Accessible name for the source list's section (required). */
    readonly sourceLabel = input.required<string>();
    /** Accessible name for the target list's section (required). */
    readonly targetLabel = input.required<string>();
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");

    protected onClick(event: Event): void {
        followMove(event.currentTarget as HTMLElement, event);
    }
}
