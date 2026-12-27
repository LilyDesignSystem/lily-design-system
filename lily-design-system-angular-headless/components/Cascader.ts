import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    inject,
    input,
    model,
    output,
    viewChild,
} from "@angular/core";
import { syncPopover } from "./Popover";
import { attachTreePopup, type TreeSelection } from "./widget-keys";

/**
 * Cascader — a trigger opening a tree of the consumer's options
 *
 * Headless Angular component. widget-keys.ts owns the keys, the module the catalogs share. Project a `role="tree"`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-cascader",
    standalone: true,
    template: `<div
        class="cascader {{ className() }}"
        [attr.data-multiple]="multiple() ? 'true' : null"
    >
        <button class="cascader-trigger" type="button" role="combobox" aria-haspopup="tree" [attr.aria-expanded]="expanded() ? 'true' : 'false'" [attr.aria-label]="label() || ariaLabel() || null" [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null" [disabled]="disabled()" (click)="triggerClick.emit($event)">
            {{ value() || placeholder() }}
        </button>
        <div #panel popover="manual" class="cascader-panel"><ng-content /></div>
    </div>`,
    host: {
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-errormessage]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cascader {
    private readonly keysHost = inject(ElementRef);
    private readonly keysDestroy = inject(DestroyRef);
    private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");

    private readonly syncPanel = afterRenderEffect(() => {
        const el = this.panel()?.nativeElement;
        if (el) syncPopover(el, this.expanded());
    });

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The ids of the description and error text, written as `aria-describedby`; they go on the element inside. */
    readonly ariaDescribedby = input<string | undefined>(undefined, { alias: "aria-describedby" });
    /** `aria-invalid`, for an error found by a script or the server; it goes on the element inside. */
    readonly ariaInvalid = input<boolean | string | undefined>(undefined, {
        alias: "aria-invalid",
    });
    /** The id of the error message, written as `aria-errormessage`; it goes on the element inside. */
    readonly ariaErrormessage = input<string | undefined>(undefined, {
        alias: "aria-errormessage",
    });
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    readonly inputId = input<string | undefined>();
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    /** Whether the panel is open. Two-way bindable. */
    readonly expanded = model<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly multiple = input<boolean>(false);
    readonly placeholder = input<string>("");
    readonly value = input<string>("");
    readonly className = input<string>("");
    readonly triggerClick = output<MouseEvent>();
    /** The chosen item, its path and every selected value. */
    readonly selectionChange = output<TreeSelection>();

    ngAfterViewInit(): void {
        const root = this.keysHost.nativeElement.querySelector(".cascader");
        this.keysDestroy.onDestroy(
            attachTreePopup(root, {
                exclusive: true,
                onOpen: (open) => this.expanded.set(open),
                onSelect: (selection) => this.selectionChange.emit(selection),
            }),
        );
    }
}
