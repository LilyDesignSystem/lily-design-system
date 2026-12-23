import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnInit,
    effect,
    input,
    model,
    viewChild,
} from "@angular/core";
import { clickedRegion, markRegions, toggleRegion, restoreRegions } from "./body-map-selection";
import { restoreOnOwnFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

export interface BodyMapRegion {
    id: string;
    label: string;
}

/**
 * BodyMap: marking regions of the body on a consumer-supplied drawing (spec/healthcare-ui item 11). A fieldset named by
 * its legend; the projected drawing is aria-hidden; every region is a real checkbox in a list, which submits with the
 * form, and a click on a shape marked data-region toggles it. `selected` is a two-way model. Props: BodyMap.md.
 */
@Component({
    selector: "lily-body-map",
    standalone: true,
    template: `<fieldset #group [attr.form]="form() ?? null" [disabled]="disabled()" class="body-map {{ className() }}" [attr.aria-label]="ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><legend class="body-map-legend">{{ label() }}</legend><div #figure class="body-map-figure" aria-hidden="true" (click)="onFigureClick($event)"><ng-content /></div><ul class="body-map-regions">@for (region of regions(); track region.id) {<li><label class="body-map-region"><input type="checkbox" [attr.form]="form() ?? null" [defaultChecked]="initial.includes(region.id)" [attr.name]="name() || null" [value]="region.id" [checked]="selected().includes(region.id)" (change)="toggle(region.id)" /> {{ region.label }}</label></li>}</ul></fieldset>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BodyMap implements OnInit {
    /** The question, rendered as the legend. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");
    readonly regions = input<BodyMapRegion[]>([]);
    /** The checkboxes' form name. */
    readonly name = input<string>("");
    readonly form = input<string>();
    readonly disabled = input(false);
    readonly selected = model<string[]>([]);
    private readonly figure = viewChild<ElementRef<HTMLDivElement>>("figure");

    private readonly group = viewChild<ElementRef<HTMLFieldSetElement>>("group");
    protected initial: string[] = [];
    private readonly takeReset = restoreOnOwnFormReset(
        () => {
            this.form();
            return this.group()?.nativeElement.form ?? null;
        },
        () => {
            this.selected.set([...this.initial]);
            restoreRegions(this.group()?.nativeElement, this.initial);
        },
    );

    constructor() {
        effect((cleanup) => {
            const figure = this.figure()?.nativeElement;
            if (figure) cleanup(markRegions(figure, this.selected()));
        });
    }

    ngOnInit(): void {
        this.initial = [...this.selected()];
        warnMissingName("BodyMap", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }

    protected toggle(id: string): void {
        const reset = this.takeReset();
        const next = toggleRegion(reset ? this.initial : this.selected(), id);
        if (reset) restoreRegions(this.group()?.nativeElement, next);
        this.selected.set(next);
    }

    protected onFigureClick(event: MouseEvent): void {
        const id = clickedRegion(event, this.regions());
        if (id) this.toggle(id);
    }
}
