import { ChangeDetectionStrategy, Component, input, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * AddressInput — an input for searching or manually entering an address
 *
 * Headless Angular component. An address is several fields, so this is the contract's `<div role="group">`, named by
 * `label`, holding the consumer's labelled inputs (street, town, postal code, country, each with its own `autocomplete`
 * token). It is the one `-input` component whose root is not an `<input>`. Ships zero CSS.
 */
@Component({
    selector: "lily-address-input",
    standalone: true,
    template: `<div class="address-input {{ className() }}" role="group" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddressInput implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    ngOnInit(): void {
        warnMissingName("AddressInput", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
