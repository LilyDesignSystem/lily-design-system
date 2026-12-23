import {
    afterNextRender,
    ChangeDetectionStrategy,
    DestroyRef,
    Component,
    computed,
    ElementRef,
    effect,
    input,
    model,
    viewChild,
    OnInit,
    inject,
    untracked,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import {
    isWheelRtl,
    isWheelTypeaheadKey,
    nextWheelIndex,
    nextWheelPrefix,
    watchWheelScroll,
    wheelMoveKey,
    wheelTypeaheadIndex,
    type WheelOption,
    type WheelOrientation,
    type WheelTypeahead,
} from "./wheel-picker";
import { restoreOnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

export type { WheelOption, WheelOrientation };

let nextUid = 0;

/**
 * WheelPicker — a single-select listbox, vertical by default, where the selection follows the cursor.
 *
 * Mirrors the Svelte canonical: moving with the arrow keys, typing, or clicking an option chooses it. The component owns
 * the roles and the keys; the wheel LOOK (scroll snapping, fading) is the consumer's CSS. `value` is a two-way `model`
 * (`[(value)]`); the listbox is `.wheel-picker-list` (`role="listbox"`, vertical, `aria-activedescendant`), each option
 * `.wheel-picker-option` (`role="option"`, `aria-selected`, `aria-disabled`). Keyboard (APG listbox, selection follows
 * focus): ArrowDown / ArrowUp (ArrowRight / ArrowLeft when horizontal, swapped right-to-left), Home / End, PageDown / PageUp, type-ahead over the labels; disabled options are skipped.
 *
 * Inputs: `label` (required), `options` (required), `value` (model), `loop`, `pageSize`, `disabled`, `orientation`,
 * `name`, `form`, `className`. The hidden input is disabled with the picker, so not submitted, and a form reset puts the
 * picker back to the value it was given first. Scrolling: when the user turns the wheel and it settles, the enabled option
 * nearest the middle is chosen; the component's own centring chooses nothing.
 * Deviation from Svelte: no rest-props spread (Angular cannot spread onto an inner element).
 */
@Component({
    selector: "lily-wheel-picker",
    providers: [provideFormValue(() => WheelPicker, "value")],
    standalone: true,
    template: `<div class="wheel-picker {{ className() }}"><div #list class="wheel-picker-list" role="listbox" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-orientation]="orientation()" [attr.aria-disabled]="disabled() ? 'true' : null" [attr.aria-activedescendant]="selectedIndex() >= 0 ? uid + '-option-' + selectedIndex() : null" [attr.tabindex]="disabled() ? -1 : 0" (keydown)="onKeydown($event)" (click)="onClick($event)">@for (option of options(); track option.value; let i = $index) {<div class="wheel-picker-option" role="option" [attr.id]="uid + '-option-' + i" [attr.aria-selected]="i === selectedIndex()" [attr.aria-disabled]="option.disabled ? 'true' : null" [attr.data-value]="option.value" [attr.data-index]="i">{{ option.label }}</div>}</div>@if (name()) {<input type="hidden" [attr.name]="name()" [value]="value()" [attr.form]="form() || null" [disabled]="disabled()" />}</div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WheelPicker implements OnInit {
    readonly className = input<string>("");
    /** Accessible name. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    /** The choices. */
    readonly options = input.required<WheelOption[]>();
    /** The selected option's value; two-way. */
    readonly value = model<string>("");
    /** Arrow keys wrap at the ends. */
    readonly loop = input<boolean>(false);
    /** Enabled options PageUp / PageDown move by. */
    readonly pageSize = input<number>(5);
    /** Ignores keys and clicks. */
    readonly disabled = input<boolean>(false);
    /** The axis the options run along. Default "vertical". */
    readonly orientation = input<WheelOrientation>("vertical");
    /** Form field name for a hidden input. */
    readonly name = input<string | undefined>(undefined);
    /** The id of the form the hidden input belongs to, when the picker is outside it. */
    readonly form = input<string | undefined>(undefined);

    protected readonly uid = `wheel-picker-${nextUid++}`;
    private readonly list = viewChild<ElementRef<HTMLElement>>("list");
    private typeahead: WheelTypeahead = { prefix: "", at: 0 };

    protected readonly selectedIndex = computed(() => {
        const value = this.value();
        return this.options().findIndex((o) => o.value === value);
    });

    constructor() {
        restoreOnFormReset(this.value, 0, this.form, () => {
            this.typeahead = { prefix: "", at: 0 };
        });
        // Keep the selected option centred in the list. Only the list scrolls (never the page), and instantly: no animation.
        effect(() => {
            void [this.list(), this.value(), this.options(), this.orientation()];
            untracked(() => this.centre());
        });
        // Scrolling chooses: when the user turns the wheel and it settles, the option in the middle becomes the value.
        const destroyRef = inject(DestroyRef);
        afterNextRender(() => {
            const el = this.list()?.nativeElement;
            if (!el) return;
            const stop = watchWheelScroll(el, {
                options: () => this.options(),
                selected: () => this.selectedIndex(),
                orientation: () => this.orientation(),
                disabled: () => this.disabled(),
                choose: (index) => this.select(index),
                recentre: () => this.centre(),
            });
            destroyRef.onDestroy(stop);
        });
    }

    private centre(): void {
        const el = this.list()?.nativeElement;
        const index = this.selectedIndex();
        if (!el || index < 0) return;
        const option = el.querySelector<HTMLElement>(`[data-index="${index}"]`);
        if (!option) return;
        // Move by the distance between the two middles: it works on either axis and in right-to-left.
        const box = el.getBoundingClientRect();
        const row = option.getBoundingClientRect();
        if (this.orientation() === "horizontal")
            el.scrollLeft += row.left + row.width / 2 - (box.left + box.width / 2);
        else el.scrollTop += row.top + row.height / 2 - (box.top + box.height / 2);
    }

    private select(index: number): void {
        if (index < 0) return;
        const next = this.options()[index].value;
        if (next === this.value()) return; // applying the selection already held is a no-op
        this.value.set(next);
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (this.disabled()) return;
        const el = this.list()?.nativeElement;
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.defaultPrevented || event.isComposing) return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const move = wheelMoveKey(event.key, this.orientation(), el ? isWheelRtl(el) : false);
        if (move) {
            event.preventDefault();
            this.select(
                nextWheelIndex(this.options(), this.selectedIndex(), move, {
                    loop: this.loop(),
                    pageSize: this.pageSize(),
                }),
            );
        } else if (isWheelTypeaheadKey(event)) {
            this.typeahead = nextWheelPrefix(this.typeahead, event.key, Date.now());
            this.select(
                wheelTypeaheadIndex(this.options(), this.selectedIndex(), this.typeahead.prefix),
            );
        }
    }

    protected onClick(event: MouseEvent): void {
        if (this.disabled()) return;
        const target = (event.target as Element).closest<HTMLElement>('[role="option"]');
        if (!target || target.getAttribute("aria-disabled") === "true") return;
        this.select(Number(target.getAttribute("data-index")));
        this.list()?.nativeElement.focus();
    }

    ngOnInit(): void {
        warnMissingName(
            "WheelPicker",
            this.label(),
            this.ariaLabel(),
            this.labelledBy(),
            this.ariaLabelledby(),
        );
    }
}
