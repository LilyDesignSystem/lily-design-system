import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    OnInit,
    input,
    viewChild,
} from "@angular/core";
import { warnMissingProp } from "./dev-warning";
import { recordListShown } from "./record-list-entries";

/**
 * ProcedureRecordList: a list of a patient's procedures, whose status is never blank (tasks.md P28-T3, spec/healthcare-ui). For any status but "known", statusLabel is the list's
 * one item. Project `<li lily-procedure-record-list-item>` items. Props: ProcedureRecordList.md.
 */
@Component({
    selector: "lily-procedure-record-list",
    standalone: true,
    template: `<ul #list class="procedure-record-list {{ className() }}" [attr.data-status]="shown().status || null" [attr.aria-label]="shown().name || null">@if (shown().showItem) {<li class="procedure-record-list-status">{{ shown().words }}</li>}<ng-content /></ul>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProcedureRecordList implements OnInit {
    readonly className = input<string>("");
    readonly status = input<
        "known" | "none-known" | "not-recorded" | "unavailable" | "omitted" | "not-applicable" | ""
    >("");
    /** The consumer's words for the status; names the list. */
    readonly statusLabel = input<string>("");
    /** The accessible name, when it should differ from statusLabel. */
    readonly label = input<string>("");
    /** Your words for a list that says none are known and holds an entry, shown instead of `statusLabel`; it never says both. */
    readonly conflictLabel = input<string>("");
    /**
     * How many entries you render, withdrawn ones (refuted, entered in error) not counted. With it, a list that says none are known
     * and holds an entry shows the conflict in server HTML, a printed summary or a page whose script failed; without it the entries
     * are found only once the script runs. Entries the count leaves out are still found then.
     */
    readonly entryCount = input<number | undefined>(undefined);

    private readonly list = viewChild<ElementRef<HTMLElement>>("list");
    protected readonly shown = recordListShown(
        "ProcedureRecordList",
        "procedure-record-list",
        this.list,
        this,
    );

    ngOnInit(): void {
        warnMissingProp(
            "ProcedureRecordList",
            "status",
            this.status(),
            "A procedure record list must say whether procedures are known, none known, not recorded, unavailable, omitted or not applicable.",
        );
        warnMissingProp(
            "ProcedureRecordList",
            "statusLabel",
            this.statusLabel(),
            "The status needs words a person can read.",
        );
    }
}
