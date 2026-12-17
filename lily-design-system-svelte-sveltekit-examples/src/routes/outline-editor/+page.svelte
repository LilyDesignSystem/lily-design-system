<script lang="ts">
    // An outline editor trial (tasks.md P96-T16, from the Roadmaps tracker's "Reading and editing records", the details
    // field). The OutlineEditor composition asks; this page decides. Rows have stable ids, a depth and text; this page
    // says which actions are refused and why (no line above to indent under, a depth limit of three levels, already at
    // the top or the bottom, the only line), accepts each request by changing the rows, moves a line with the lines under
    // it, and offers Undo after a removal. In English and Welsh (the Welsh is an unreviewed draft).
    // e2e/outline-editor.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import OutlineEditor, {
        type OutlineAction,
        type OutlineRequest,
        type OutlineRow,
    } from "#lib/compositions/OutlineEditor.svelte";

    const MAX_DEPTH = 2;
    const words = {
        en: {
            language: "Language",
            outline: "Details",
            row: (n: number, depth: number) => `Detail ${n}, level ${depth + 1}`,
            actions: {
                indent: (n: number) => `Indent detail ${n}`,
                outdent: (n: number) => `Outdent detail ${n}`,
                up: (n: number) => `Move detail ${n} up`,
                down: (n: number) => `Move detail ${n} down`,
                remove: (n: number) => `Remove detail ${n}`,
            },
            refusals: {
                noParent:
                    "This detail cannot be indented: there is no detail above it at its level to go under.",
                tooDeep: "This detail cannot be indented: details go three levels deep at most.",
                top: "This detail is already at the top level.",
                first: "This detail is already first at its level.",
                last: "This detail is already last at its level.",
                only: "The only detail cannot be removed.",
            },
            moved: "Moved.",
            removed: (text: string, under: number) =>
                under === 0
                    ? `Removed "${text}".`
                    : `Removed "${text}" and ${under} ${under === 1 ? "detail" : "details"} under it.`,
            undo: "Undo removal",
            putBack: (text: string) => `Put back "${text}".`,
        },
        cy: {
            language: "Iaith",
            outline: "Manylion",
            row: (n: number, depth: number) => `Manylyn ${n}, lefel ${depth + 1}`,
            actions: {
                indent: (n: number) => `Mewnoli manylyn ${n}`,
                outdent: (n: number) => `Allanoli manylyn ${n}`,
                up: (n: number) => `Symud manylyn ${n} i fyny`,
                down: (n: number) => `Symud manylyn ${n} i lawr`,
                remove: (n: number) => `Dileu manylyn ${n}`,
            },
            refusals: {
                noParent:
                    "Ni ellir mewnoli'r manylyn hwn: nid oes manylyn uwch ei ben ar ei lefel i fynd oddi tano.",
                tooDeep:
                    "Ni ellir mewnoli'r manylyn hwn: mae manylion yn mynd i dair lefel ar y mwyaf.",
                top: "Mae'r manylyn hwn eisoes ar y lefel uchaf.",
                first: "Mae'r manylyn hwn eisoes yn gyntaf ar ei lefel.",
                last: "Mae'r manylyn hwn eisoes yn olaf ar ei lefel.",
                only: "Ni ellir dileu'r unig fanylyn.",
            },
            moved: "Wedi symud.",
            removed: (text: string, under: number) =>
                under === 0
                    ? `Wedi dileu "${text}".`
                    : `Wedi dileu "${text}" a'r ${under} manylyn oddi tano.`,
            undo: "Dadwneud y dileu",
            putBack: (text: string) => `Wedi rhoi "${text}" yn ôl.`,
        },
    };
    let language = $state<"en" | "cy">("en");
    const t = $derived(words[language]);

    let rows = $state<OutlineRow[]>([
        { id: "d1", depth: 0, text: "Pharmacies receive prescriptions electronically" },
        { id: "d2", depth: 1, text: "From GP practices" },
        { id: "d3", depth: 1, text: "From out-of-hours services" },
        { id: "d4", depth: 0, text: "People choose their pharmacy" },
    ]);
    let status = $state("");
    let undo = $state<{ before: OutlineRow[]; id: string; text: string } | null>(null);
    let editor: { focusRow: (id: string) => Promise<void> } | undefined = $state();

    // The end (exclusive) of the branch starting at index: the row and every deeper row after it.
    function branchEnd(list: OutlineRow[], index: number) {
        let end = index + 1;
        while (end < list.length && list[end].depth > list[index].depth) end++;
        return end;
    }
    function previousSibling(list: OutlineRow[], index: number) {
        for (let i = index - 1; i >= 0; i--) {
            if (list[i].depth < list[index].depth) return -1;
            if (list[i].depth === list[index].depth) return i;
        }
        return -1;
    }
    function nextSibling(list: OutlineRow[], index: number) {
        const end = branchEnd(list, index);
        return end < list.length && list[end].depth === list[index].depth ? end : -1;
    }

    function refusal(action: OutlineAction, row: OutlineRow, index: number): string | null {
        const r = t.refusals;
        switch (action) {
            case "indent": {
                if (previousSibling(rows, index) < 0) return r.noParent;
                const deepest = Math.max(
                    ...rows.slice(index, branchEnd(rows, index)).map((x) => x.depth),
                );
                return deepest >= MAX_DEPTH ? r.tooDeep : null;
            }
            case "outdent":
                return row.depth === 0 ? r.top : null;
            case "up":
                return previousSibling(rows, index) < 0 ? r.first : null;
            case "down":
                return nextSibling(rows, index) < 0 ? r.last : null;
            case "remove":
                return rows.length === 1 ? r.only : null;
        }
    }

    function onrequest(request: OutlineRequest) {
        const index = rows.findIndex((row) => row.id === request.id);
        if (index < 0) return;
        if (request.action === "text") {
            rows = rows.map((row) =>
                row.id === request.id ? { ...row, text: request.text } : row,
            );
            return;
        }
        const end = branchEnd(rows, index);
        const branch = rows.slice(index, end);
        undo = null;
        switch (request.action) {
            case "indent":
            case "outdent": {
                const by = request.action === "indent" ? 1 : -1;
                rows = [
                    ...rows.slice(0, index),
                    ...branch.map((row) => ({ ...row, depth: row.depth + by })),
                    ...rows.slice(end),
                ];
                status = t.moved;
                return;
            }
            case "up": {
                const before = previousSibling(rows, index);
                rows = [
                    ...rows.slice(0, before),
                    ...branch,
                    ...rows.slice(before, index),
                    ...rows.slice(end),
                ];
                status = t.moved;
                return;
            }
            case "down": {
                const after = nextSibling(rows, index);
                const afterEnd = branchEnd(rows, after);
                rows = [
                    ...rows.slice(0, index),
                    ...rows.slice(after, afterEnd),
                    ...branch,
                    ...rows.slice(afterEnd),
                ];
                status = t.moved;
                return;
            }
            case "remove": {
                undo = { before: rows, id: request.id, text: rows[index].text };
                rows = [...rows.slice(0, index), ...rows.slice(end)];
                status = t.removed(undo.text, branch.length - 1);
                return;
            }
        }
    }

    function putBack() {
        if (!undo) return;
        const { before, id, text } = undo;
        rows = before;
        undo = null;
        status = t.putBack(text);
        void editor?.focusRow(id);
    }
</script>

<svelte:head>
    <title>An outline editor — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>An outline editor</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        A trial: each line can be typed in, indented, outdented, moved with the lines under it, or
        removed with Undo. The outline only asks; this page decides what is allowed and says why
        when it is not.
    </p>
    <label for="outline-editor-language">{t.language}</label>
    <select
        id="outline-editor-language"
        class="select"
        bind:value={language}
    >
        <option value="en">English</option>
        <option value="cy">Cymraeg</option>
    </select>

    <div lang={language}>
        <OutlineEditor
            bind:this={editor}
            {rows}
            label={t.outline}
            rowLabel={(row, index) => t.row(index + 1, row.depth)}
            actionLabel={(action, _row, index) => t.actions[action](index + 1)}
            {refusal}
            {onrequest}
            {status}
        />
        {#if undo}
            <Button
                type="button"
                onclick={putBack}>{t.undo}</Button
            >
        {/if}
    </div>
</main>

<style>
    :global(.outline-editor-list .outline-editor-list) {
        padding-inline-start: var(--lily-space-lg, 2rem);
    }
    :global(.outline-editor-actions) {
        display: flex;
        flex-wrap: wrap;
        gap: var(--lily-space-xs, 0.25rem);
    }
</style>
