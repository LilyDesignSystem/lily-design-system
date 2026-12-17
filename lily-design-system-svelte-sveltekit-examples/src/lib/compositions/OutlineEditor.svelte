<script
    lang="ts"
    module
>
    /** One line of the outline: a stable id, its depth (0 is the top) and its text. */
    export type OutlineRow = { id: string; depth: number; text: string };
    /** What a row's buttons ask for. */
    export type OutlineAction = "indent" | "outdent" | "up" | "down" | "remove";
    /** A request for the caller to accept or refuse. */
    export type OutlineRequest =
        { action: OutlineAction; id: string } | { action: "text"; id: string; text: string };
</script>

<script lang="ts">
    // OutlineEditor: a trial composition, not a catalog component (tasks.md P96-T16, from the Roadmaps tracker's
    // "Reading and editing records", the details field). Nested native lists + TextAreaInput + Button.
    //
    // - Controlled: the rows (stable id, depth, text) are the caller's. The outline only asks: every button press and
    //   every keystroke is a request, and nothing changes until the caller changes `rows`.
    // - The caller decides what is allowed: `refusal` gives the reason an action is refused for a row (no line above to
    //   indent under, already at the top, the depth limit). A refused button stays focusable with aria-disabled; pressing
    //   it says the reason in the status line, and focus stays.
    // - After an accepted move the outline follows the row by its id: focus goes to the same button on the same row,
    //   wherever it now is. After a removal focus goes to the line now in its place, else the one before.
    // - Each line keeps its element while it stays at its level, so typing never moves the caret, and a line that grows
    //   (autoResize) keeps it too.
    // - focusRow(id) puts focus in a line's field, for the caller's Undo.
    // - Every word is the caller's.
    import Button from "#lib/components/Button/Button.svelte";
    import TextAreaInput from "#lib/components/TextAreaInput/TextAreaInput.svelte";
    import { tick } from "svelte";

    let {
        rows,
        label,
        rowLabel,
        actionLabel,
        refusal,
        onrequest,
        status = undefined,
    }: {
        rows: OutlineRow[];
        /** Names the outline. */
        label: string;
        /** Each line's field label, such as "Detail 2". */
        rowLabel: (row: OutlineRow, index: number) => string;
        /** Each button's text, such as "Indent detail 2". */
        actionLabel: (action: OutlineAction, row: OutlineRow, index: number) => string;
        /** Why the caller refuses an action for a row, or null when it is allowed. */
        refusal: (action: OutlineAction, row: OutlineRow, index: number) => string | null;
        /** Every request. The caller accepts it by changing `rows`. */
        onrequest: (request: OutlineRequest) => void;
        /** The caller's words for the last accepted change (and its Undo), in the polite status line. */
        status?: string;
    } = $props();

    const ACTIONS: OutlineAction[] = ["indent", "outdent", "up", "down", "remove"];
    const uid = $props.id();
    let root: HTMLElement | undefined = $state();
    let refused = $state("");

    type Node = { row: OutlineRow; index: number; children: Node[] };
    // The flat rows as a tree: a row's children are the deeper rows after it, up to the next row as shallow as it.
    const tree = $derived.by(() => {
        const top: Node[] = [];
        const stack: Node[] = [];
        rows.forEach((row, index) => {
            const node: Node = { row, index, children: [] };
            while (stack.length > 0 && stack[stack.length - 1].row.depth >= row.depth) stack.pop();
            (stack.length > 0 ? stack[stack.length - 1].children : top).push(node);
            stack.push(node);
        });
        return top;
    });

    const fieldId = (id: string) => `outline-editor-${uid}-${id}`;

    /** Puts focus in a line's field, the caret at its end. */
    export async function focusRow(id: string) {
        await tick();
        const field = document.getElementById(fieldId(id)) as HTMLTextAreaElement | null;
        field?.focus();
        field?.setSelectionRange(field.value.length, field.value.length);
    }

    async function press(action: OutlineAction, row: OutlineRow, index: number) {
        const why = refusal(action, row, index);
        if (why) {
            refused = why;
            return;
        }
        refused = "";
        onrequest({ action, id: row.id });
        await tick();
        if (action === "remove") {
            const next = rows[index] ?? rows[index - 1];
            if (next) void focusRow(next.id);
            return;
        }
        // Follow the row by id: the same button on the same row, wherever the move put it.
        root?.querySelector<HTMLElement>(
            `[data-row-id="${CSS.escape(row.id)}"] > .outline-editor-actions [data-action="${action}"]`,
        )?.focus();
    }
</script>

{#snippet branch(nodes: Node[])}
    <ul class="outline-editor-list">
        {#each nodes as { row, index, children } (row.id)}
            <li
                class="outline-editor-row"
                data-row-id={row.id}
                data-depth={row.depth}
            >
                <label for={fieldId(row.id)}>{rowLabel(row, index)}</label>
                <TextAreaInput
                    id={fieldId(row.id)}
                    value={row.text}
                    rows={1}
                    autoResize
                    oninput={(event) =>
                        onrequest({ action: "text", id: row.id, text: event.currentTarget.value })}
                />
                <div class="outline-editor-actions">
                    {#each ACTIONS as action (action)}
                        {@const why = refusal(action, row, index)}
                        <Button
                            type="button"
                            data-action={action}
                            aria-disabled={why ? "true" : undefined}
                            onclick={() => press(action, row, index)}
                            >{actionLabel(action, row, index)}</Button
                        >
                    {/each}
                </div>
                {#if children.length > 0}
                    {@render branch(children)}
                {/if}
            </li>
        {/each}
    </ul>
{/snippet}

<div
    class="outline-editor"
    role="group"
    aria-label={label}
    bind:this={root}
>
    {@render branch(tree)}
    <p
        class="outline-editor-status"
        role="status"
    >
        {refused || status || ""}
    </p>
</div>
