import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * FlexStack — a flex layout container for vertical or horizontal stacking with consistent gap
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `flex-stack` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-flex-stack",
    standalone: true,
    template: `<div class="flex-stack {{ className() }}" [attr.data-direction]="direction()" [attr.data-gap]="inlineStyle() ? null : gap()" [attr.data-align]="inlineStyle() ? null : align() || null" [attr.data-justify]="inlineStyle() ? null : justify() || null" [style.display]="inlineStyle() ? 'flex' : null" [style.flex-direction]="inlineStyle() ? direction() : null" [style.gap]="inlineStyle() ? gap() : null" [style.align-items]="inlineStyle() ? (align() ?? null) : null" [style.justify-content]="inlineStyle() ? (justify() ?? null) : null"><ng-content /></div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlexStack {
    readonly className = input<string>("");
    /** Main axis. */
    readonly direction = input<"row" | "column">("column");
    /** Gap between items, any CSS length. */
    readonly gap = input<string>("1rem");
    /** align-items value. */
    readonly align = input<string | undefined>(undefined);
    /** justify-content value. */
    readonly justify = input<string | undefined>(undefined);
    /**
     * false: write no style attribute; expose the layout as data-direction, data-gap, data-align and data-justify for
     * the consumer's stylesheet, so the component renders under a Content Security Policy without 'unsafe-inline'
     * styles (tasks.md P96-T28).
     */
    readonly inlineStyle = input<boolean>(true);
}
