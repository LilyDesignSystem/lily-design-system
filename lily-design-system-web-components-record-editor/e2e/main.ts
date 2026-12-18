import { createRecordDraft, type RecordEditor, type RecordEditorDialog } from "../index.js";
import {
    harnessFields,
    VALUES,
    type Key,
} from "../../lily-design-system-svelte-record-editor/e2e/harness-fields.js";

let today = "2026-12-14";
const fields = harnessFields(() => today);

document.getElementById("app")!.innerHTML = `<main>
    <h1 id="fallback" tabindex="-1">Roadmap</h1>
    <button id="opener" type="button">Edit</button>
    <button id="outside" type="button">Outside</button>
    <output id="log"></output>
    <lily-record-editor-dialog heading="Edit roadmap" close-label="Close">
        <lily-record-editor label="Roadmap details" confirm-label="Done" cancel-label="Cancel" error-prefix="Gwall:">
            <input id="nested" aria-label="Nested widget" />
        </lily-record-editor>
        <p>
            <button id="busy" type="button">Toggle busy</button>
            <button id="restart" type="button">Start again</button>
            <button id="side" type="button">Switch width</button>
            <button id="midnight" type="button">Midnight</button>
            <button id="drop-opener" type="button">Remove opener</button>
        </p>
    </lily-record-editor-dialog>
</main>`;

const dialog = document.querySelector<RecordEditorDialog>("lily-record-editor-dialog")!;
const editor = document.querySelector<RecordEditor<Key>>("lily-record-editor")!;
const lines: string[] = [];
function say(line: string) {
    lines.push(line);
    document.getElementById("log")!.textContent = lines.join(",");
}
const press = (id: string, act: () => void) =>
    document.getElementById(id)!.addEventListener("click", act);
function requestClose(reason: string) {
    say(`request:${reason}`);
    dialog.open = false;
}

editor.renderAdjacent = ({ field, change }) => {
    if (field.key !== "when") return null;
    const button = document.createElement("button");
    button.id = "today";
    button.type = "button";
    button.textContent = "Today";
    button.addEventListener("click", () => change(today));
    return button;
};
dialog.returnFocus = () => document.getElementById("fallback");
dialog.addEventListener("requestclose", (event) =>
    requestClose((event as CustomEvent<{ reason: string }>).detail.reason),
);
editor.addEventListener("recordconfirm", (event) => {
    say(`done:${JSON.stringify((event as CustomEvent<{ patch: object }>).detail.patch)}`);
    dialog.open = false;
});
editor.addEventListener("recordcancel", () => requestClose("close"));
press("opener", () => {
    editor.draft = createRecordDraft(fields, VALUES);
    dialog.open = true;
});
press("outside", () => say("outside"));
press("busy", () => {
    dialog.busy = !dialog.busy;
    editor.toggleAttribute("busy", dialog.busy);
});
press("restart", () => editor.draft!.cancel());
press("side", () => {
    const side = dialog.getAttribute("placement") === "side";
    dialog.setAttribute("placement", side ? "center" : "side");
});
press("midnight", () => (today = "2026-12-15"));
press("drop-opener", () => document.getElementById("opener")!.remove());
document.getElementById("nested")!.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    say("nested-escape");
});
