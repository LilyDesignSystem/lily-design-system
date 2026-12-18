import { Component, provideZonelessChangeDetection, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { createRecordDraft, type RecordDraft } from "../record-draft";
import { RecordEditor } from "../record-editor.component";
import { RecordEditorDialog } from "../record-editor-dialog.component";
import {
    harnessFields,
    VALUES,
    type Key,
} from "../../lily-design-system-svelte-record-editor/e2e/harness-fields";

let today = "2026-12-14";
const fields = harnessFields(() => today);

@Component({
    selector: "app-harness",
    imports: [RecordEditor, RecordEditorDialog],
    template: `
        <main>
            <h1 id="fallback" tabindex="-1">Roadmap</h1>
            @if (!removeOpener()) {
                <button id="opener" type="button" (click)="start()">Edit</button>
            }
            <button id="outside" type="button" (click)="say('outside')">Outside</button>
            <output id="log">{{ log().join(",") }}</output>
            <ng-template #beside let-bound>
                @if (bound.field.key === "when") {
                    <button id="today" type="button" (click)="setToday(bound.change)">Today</button>
                }
            </ng-template>
            <lily-record-editor-dialog
                [open]="open()"
                heading="Edit roadmap"
                closeLabel="Close"
                [placement]="placement()"
                [busy]="busy()"
                [returnFocus]="fallback"
                (closeRequested)="requestClose($event)"
            >
                <lily-record-editor
                    [draft]="draft()"
                    label="Roadmap details"
                    confirmLabel="Done"
                    cancelLabel="Cancel"
                    [busy]="busy()"
                    errorPrefix="Gwall:"
                    [adjacent]="beside"
                    (confirmed)="done($event.patch)"
                    (cancelled)="requestClose('close')"
                >
                    <input id="nested" aria-label="Nested widget" (keydown)="nestedKey($event)" />
                </lily-record-editor>
                <p>
                    <button id="busy" type="button" (click)="busy.set(!busy())">Toggle busy</button>
                    <button id="restart" type="button" (click)="draft().cancel()">Start again</button>
                    <button id="side" type="button" (click)="turn()">Switch width</button>
                    <button id="midnight" type="button" (click)="midnight()">Midnight</button>
                    <button id="drop-opener" type="button" (click)="removeOpener.set(true)">Remove opener</button>
                </p>
            </lily-record-editor-dialog>
        </main>
    `,
})
class Harness {
    readonly open = signal(false);
    readonly busy = signal(false);
    readonly placement = signal<"center" | "side">("center");
    readonly draft = signal<RecordDraft<Key>>(createRecordDraft(fields, VALUES));
    readonly log = signal<string[]>([]);
    readonly removeOpener = signal(false);
    readonly fallback = () => document.getElementById("fallback");

    say(line: string) {
        this.log.update((lines) => [...lines, line]);
    }
    start() {
        this.draft.set(createRecordDraft(fields, VALUES));
        this.open.set(true);
    }
    requestClose(reason: "escape" | "close") {
        this.say(`request:${reason}`);
        this.open.set(false);
    }
    done(patch: object) {
        this.say(`done:${JSON.stringify(patch)}`);
        this.open.set(false);
    }
    nestedKey(event: KeyboardEvent) {
        if (event.key !== "Escape") return;
        event.preventDefault();
        this.say("nested-escape");
    }
    turn() {
        this.placement.update((now) => (now === "side" ? "center" : "side"));
    }
    setToday(change: (value: string) => void) {
        change(today);
    }
    midnight() {
        today = "2026-12-15";
    }
}

void bootstrapApplication(Harness, { providers: [provideZonelessChangeDetection()] });
