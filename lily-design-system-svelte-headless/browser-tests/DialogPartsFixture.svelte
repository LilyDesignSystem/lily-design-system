<script lang="ts">
    // RecordEditor's markup inside a caller-owned Dialog, with a TimeoutDialog that can open above it (tasks.md P96-T21;
    // the Roadmaps tracker, "Dialog parts"). The caller owns the surface's heading, dismiss button and footer; the form
    // brings its own field, error and action hooks. The strings are Welsh, as in the Roadmaps journey.
    import Dialog from "../components/Dialog/Dialog.svelte";
    import TimeoutDialog from "../components/TimeoutDialog/TimeoutDialog.svelte";

    let open = $state(false);
    let warning = $state(false);
    export function setWarning(value: boolean) {
        warning = value;
    }
    const fields = ["Enw byr", "Enw'r cynnyrch", "Statws", "Teulu", "Sefydliadau", "Perchennog"];
</script>

<button
    type="button"
    id="opener"
    onclick={() => (open = true)}>Golygu'r eitem</button
>
<Dialog
    bind:open
    label=""
    aria-labelledby="parts-heading"
>
    <h2 id="parts-heading">Golygu'r eitem ar y map trywydd</h2>
    <button
        class="button"
        type="button"
        id="dismiss"
        aria-label="Cau"
        onclick={() => (open = false)}>×</button
    >
    <form
        class="record-editor"
        aria-label="Eitem"
        novalidate
    >
        <div class="record-editor-fields">
            {#each fields as name, index (name)}
                <div
                    class="record-editor-field"
                    data-key={`f${index}`}
                    data-kind="text"
                >
                    <label
                        class="record-editor-label"
                        for={`f${index}`}>{name}</label
                    >
                    <input
                        class="record-editor-input"
                        id={`f${index}`}
                        value="Ap GIG Cymru"
                    />
                </div>
            {/each}
            <div
                class="record-editor-field"
                data-key="detail"
                data-kind="textarea"
                data-invalid=""
            >
                <label
                    class="record-editor-label"
                    for="detail">Manylion</label
                >
                <p
                    class="record-editor-error"
                    id="detail-error"
                >
                    <span class="record-editor-error-prefix">Gwall:</span> Rhowch fanylion
                </p>
                <textarea
                    class="record-editor-textarea"
                    id="detail"
                    aria-invalid="true"
                    aria-describedby="detail-error"
                    rows="6"></textarea>
            </div>
        </div>
        <div class="record-editor-actions">
            <button
                class="button record-editor-confirm"
                type="submit">Cadw'r newidiadau</button
            >
            <button
                class="button record-editor-cancel"
                type="button"
                onclick={() => (open = false)}>Canslo</button
            >
        </div>
    </form>
</Dialog>
<TimeoutDialog
    label="Mae eich sesiwn ar fin dod i ben"
    bind:open={warning}
>
    <p>Byddwch yn cael eich allgofnodi mewn 2 funud.</p>
    <button
        class="button"
        type="button"
        id="stay"
        onclick={() => (warning = false)}>Aros wedi mewngofnodi</button
    >
    <button
        class="button"
        type="button">Allgofnodi</button
    >
</TimeoutDialog>
