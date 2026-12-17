import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * ArgentinaCodigoUnicoDeIdentificacionLaboralView — a read-only display of Argentina's Código Único de Identificación Laboral (CUIL)
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `argentina-codigo-unico-de-identificacion-laboral-view` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-argentina-codigo-unico-de-identificacion-laboral-view",
    standalone: true,
    template: `<span class="argentina-codigo-unico-de-identificacion-laboral-view {{ className() }}">@if (label()) {<span class="screen-reader-span">{{ label() + "\u00a0" }}</span>}{{ value() }}</span>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArgentinaCodigoUnicoDeIdentificacionLaboralView {
    /** Hidden text naming the value, for when no visible caption does. */
    readonly label = input<string>("");
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    /** The value to display read-only. */
    readonly value = input<string>("");
}
