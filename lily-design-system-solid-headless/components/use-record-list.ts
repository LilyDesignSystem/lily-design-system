// Whether a record list that says "none known" holds an entry, and so what it shows (HC-C17, tasks.md P50-T2). The entries are counted
// by the app (entryCount, which a server render sees, P86-T8) and read from the page, and watched. Internal: shared by the seven record lists.
import { createEffect, createSignal } from "solid-js";
import { followed } from "./followed";
import { warnMissingProp } from "./dev-warning";
import { recordListState, watchEntries } from "./record-list-state";

interface Given {
    status: string;
    statusLabel: string;
    conflictLabel?: string;
    entryCount?: number;
    label?: string;
}

export function useRecordList(component: string, base: string, given: Given) {
    let list: HTMLUListElement | undefined;
    const [found, setFound] = createSignal(false);

    createEffect(
        followed(() => given.status),
        (status) => {
            if (status !== "none-known" || !list) {
                setFound(false);
                return;
            }
            return watchEntries(list, base, (now) => setFound(now));
        },
    );

    const shown = () =>
        recordListState(
            {
                status: given.status,
                statusLabel: given.statusLabel,
                conflictLabel: given.conflictLabel,
                label: given.label,
            },
            (given.entryCount ?? 0) > 0 || found(),
        );
    createEffect(
        followed(() => ({ conflict: shown().conflict, words: given.conflictLabel })),
        ({ conflict, words }) => {
            if (conflict)
                warnMissingProp(
                    component,
                    "conflictLabel",
                    words,
                    "It says none are known and holds an entry: only the entry is shown until you say so in words.",
                );
        },
    );
    return { shown, ref: (element: HTMLUListElement) => (list = element) };
}
