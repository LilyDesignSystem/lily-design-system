import {
    afterEveryRender,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnInit,
    computed,
    effect,
    inject,
    input,
    signal,
} from "@angular/core";
import { warnMissingProp } from "./dev-warning";
import { watchConflict } from "./record-list-state";
import {
    ipsSectionCode,
    ipsSectionId,
    ipsSectionIsRequired,
    ipsSectionLevel,
} from "./ips-sections";
import type { IpsSectionStatus } from "./ips-sections";

/**
 * InternationalPatientSummarySection — one section of an International Patient Summary (HL7 FHIR IPS, ISO 27269).
 *
 * A <section> named by its heading, carrying the section's key, LOINC code, status and whether the IPS requires it, as data.
 * For any status but "known" the consumer's words are shown under the heading. Content marked `narrative` is projected into a
 * <details> after the entries, rendered when `narrativeLabel` is given. Content marked `meta` and then `warning` is projected
 * between the heading and the entries; Angular cannot tell whether content was projected, so there is no wrapper element,
 * and the projected element carries its own class. See components/international-patient-summary-section.
 */
@Component({
    selector: "lily-international-patient-summary-section",
    standalone: true,
    template: `<section
      class="international-patient-summary-section {{ className() }}"
      [attr.id]="sectionId()"
      [attr.aria-labelledby]="headingId()"
      [attr.data-section]="section() || null"
      [attr.data-code]="sectionCode() || null"
      [attr.data-status]="status()"
      [attr.data-required]="isRequired() ? 'true' : null"
      [attr.data-level]="sectionLevel() || null"
    >@switch (headingLevel()) {
      @case (3) {<h3 [attr.id]="headingId()" class="international-patient-summary-section-heading">{{ heading() }}</h3>}
      @case (4) {<h4 [attr.id]="headingId()" class="international-patient-summary-section-heading">{{ heading() }}</h4>}
      @case (5) {<h5 [attr.id]="headingId()" class="international-patient-summary-section-heading">{{ heading() }}</h5>}
      @case (6) {<h6 [attr.id]="headingId()" class="international-patient-summary-section-heading">{{ heading() }}</h6>}
      @default {<h2 [attr.id]="headingId()" class="international-patient-summary-section-heading">{{ heading() }}</h2>}
    }@if (status() !== "known" && statusLabel() && statusPlacement() !== "list" && !listInConflict()) {<p class="international-patient-summary-section-status">{{ statusLabel() }}</p>}<ng-content select="[meta]" /><ng-content select="[warning]" /><ng-content />@if (narrativeLabel()) {<details class="international-patient-summary-section-narrative" [open]="narrativeOpen()"><summary>{{ narrativeLabel() }}</summary><ng-content select="[narrative]" /></details>}</section>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InternationalPatientSummarySection implements OnInit {
    readonly className = input<string>("");
    /** The IPS section key, such as "allergies"; data-section. */
    readonly section = input<string>("");
    readonly heading = input<string>("");
    readonly headingLevel = input<2 | 3 | 4 | 5 | 6>(2);
    readonly status = input<IpsSectionStatus>("known");
    /** The status in words; required for any status but "known". */
    readonly statusLabel = input<string>("");
    /** Where a status other than "known" is said in words: "heading" (default) prints `statusLabel` under the heading; "list" leaves the words to the record list inside, whose own status item says them, so they are not shown twice. */
    readonly statusPlacement = input<"heading" | "list">("heading");
    /**
     * How many entries you render, withdrawn ones not counted. With it, a section that says none are known and holds an entry leaves
     * its `statusLabel` line out of server HTML too, so the record list inside says the conflict; give that list its `entryCount` too.
     */
    readonly entryCount = input<number | undefined>(undefined);
    /** The LOINC code; default the IPS code for the key. */
    readonly code = input<string | undefined>(undefined);
    /** Default whether the IPS requires the section. */
    readonly required = input<boolean | undefined>(undefined);
    /** The section's level in the IPS: "required", "recommended" or "optional". Default the registry's level for the key; data-level. */
    readonly level = input<"required" | "recommended" | "optional" | undefined>(undefined);
    readonly id = input<string | undefined>(undefined);
    /** The same as its summary's; ids are {idPrefix}-{section}. */
    readonly idPrefix = input<string | undefined>(undefined);
    /** The narrative's summary; the <details> renders only with it. */
    readonly narrativeLabel = input<string>("");
    readonly narrativeOpen = input<boolean>(false);

    // "None known" is never printed above a record list that holds an entry (HC-C17, tasks.md P50-T29).
    private readonly found = signal(false);
    protected readonly listInConflict = computed(
        () => (this.status() === "none-known" && (this.entryCount() ?? 0) > 0) || this.found(),
    );
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

    constructor() {
        // Projected meta and warning get the classes the themes style; Svelte wraps them instead, and an always-present
        // wrapper here would draw an empty warning box (tasks.md P96-T76). After every render: they may come later.
        afterEveryRender(() => {
            for (const part of ["meta", "warning"])
                this.host.nativeElement
                    .querySelectorAll(`:scope > section > [${part}]`)
                    .forEach((el) =>
                        el.classList.add(`international-patient-summary-section-${part}`),
                    );
        });
        effect((onCleanup) => {
            if (this.status() !== "none-known") {
                this.found.set(false);
                return;
            }
            onCleanup(watchConflict(this.host.nativeElement, (now) => this.found.set(now)));
        });
    }

    protected readonly sectionId = computed(() =>
        ipsSectionId(this.section(), this.id(), this.idPrefix()),
    );
    protected readonly headingId = computed(() => `${this.sectionId()}-heading`);
    protected readonly sectionCode = computed(() => this.code() ?? ipsSectionCode(this.section()));
    protected readonly sectionLevel = computed(
        () => this.level() ?? ipsSectionLevel(this.section()),
    );
    protected readonly isRequired = computed(
        () => this.required() ?? ipsSectionIsRequired(this.section()),
    );

    ngOnInit(): void {
        warnMissingProp(
            "InternationalPatientSummarySection",
            "heading",
            this.heading(),
            "A section needs a heading.",
        );
        if (this.status() !== "known" && this.statusPlacement() !== "list") {
            warnMissingProp(
                "InternationalPatientSummarySection",
                "statusLabel",
                this.statusLabel(),
                "A section that is not known must say why, in words.",
            );
        }
    }
}
