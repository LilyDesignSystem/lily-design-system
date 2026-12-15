// A roadmap's product details, as the Roadmaps staff editor needs them. Done stages a patch and never writes;
// saving is a separate, confirmed action elsewhere.
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { RecordEditor } from "../record-editor.component";
import { RecordEditorDialog } from "../record-editor-dialog.component";
import {
    createRecordDraft,
    itemsOf,
    localToday,
    maxCodePoints,
    maxItemCodePoints,
    notAfterToday,
    required,
    valueOf,
    type RecordDraft,
    type RecordDraftResult,
    type RecordField,
} from "../record-draft";

type Key =
    | "shortName"
    | "title"
    | "statusLabel"
    | "vision"
    | "family"
    | "organisations"
    | "tags"
    | "lastUpdated";

const fields: RecordField<Key>[] = [
    {
        key: "shortName",
        kind: "fixed",
        label: "Short name",
        hint: "Part of the public address; it cannot change.",
    },
    {
        key: "title",
        kind: "text",
        label: "Product name",
        validate: [
            required("Enter a product name"),
            maxCodePoints(80, "Use 80 characters or fewer"),
        ],
    },
    { key: "statusLabel", kind: "text", label: "Status" },
    { key: "vision", kind: "paragraph", label: "Vision", attributes: { rows: 5 } },
    {
        key: "family",
        kind: "choice",
        label: "Family",
        options: [
            { value: "", label: "No family" },
            { value: "clinical", label: "Clinical systems" },
            { value: "data", label: "Data and analytics" },
        ],
        unlistedLabel: (id) => `A family no longer listed (${id})`,
    },
    {
        key: "organisations",
        kind: "set",
        label: "Organisations",
        options: [
            { value: "aneurin-bevan", label: "Aneurin Bevan" },
            { value: "betsi-cadwaladr", label: "Betsi Cadwaladr" },
            { value: "cardiff-and-vale", label: "Cardiff and Vale" },
        ],
    },
    {
        key: "tags",
        kind: "list",
        label: "Tags",
        validate: maxItemCodePoints(30, "Use 30 characters or fewer for each tag"),
    },
    {
        key: "lastUpdated",
        kind: "date",
        label: "Last updated",
        badInputMessage: "Enter a real date",
        validate: notAfterToday(localToday, "The date cannot be in the future"),
    },
];

const roadmap = {
    shortName: "eprs",
    title: "Electronic patient records",
    statusLabel: "Beta",
    vision: "One record, wherever the patient is seen.",
    family: "retired-family",
    organisations: "cardiff-and-vale",
    tags: "records\nwales",
    lastUpdated: "2026-11-30",
};

@Component({
    selector: "lily-record-editor-roadmap-example",
    standalone: true,
    imports: [RecordEditor, RecordEditorDialog],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <button type="button" (click)="edit()">Edit product details</button>
    <output>{{ staged() }}</output>

    <lily-record-editor-dialog
      [(open)]="open"
      heading="Product details"
      closeLabel="Close"
      placement="side"
      (closeRequested)="open.set(false)"
    >
      @if (draft(); as d) {
        <lily-record-editor
          [draft]="d"
          label="Product details"
          confirmLabel="Done"
          cancelLabel="Cancel"
          [custom]="tags"
          (confirmed)="confirmed($event)"
          (cancelled)="open.set(false)"
        />
      }
    </lily-record-editor-dialog>

    <!-- Tags, one per line, kept in order. A real tag control would go here. -->
    <ng-template #tags let-f>
      <textarea
        [id]="f.id"
        [attr.aria-describedby]="f.describedBy"
        [attr.aria-invalid]="f.invalid ? 'true' : null"
        [value]="lines(f.value)"
        (input)="f.change(joined($any($event.target).value))"
      ></textarea>
    </ng-template>
  `,
})
export class RoadmapExample {
    readonly open = signal(false);
    readonly draft = signal<RecordDraft<Key> | undefined>(undefined);
    readonly staged = signal("");

    edit(): void {
        // A fresh draft on an explicit open only; a refresh of the roadmap never replaces it.
        this.draft.set(createRecordDraft(fields, roadmap));
        this.open.set(true);
    }

    confirmed({ patch }: Extract<RecordDraftResult<Key>, { kind: "done" }>): void {
        this.staged.set(Object.keys(patch).length ? JSON.stringify(patch) : "");
        this.open.set(false);
    }

    lines(value: string): string {
        return itemsOf(value).join("\n");
    }

    joined(text: string): string {
        return valueOf(itemsOf(text));
    }
}
