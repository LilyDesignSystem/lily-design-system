/**
 * Holding a grid's order while its rows change (tasks.md P100-T4). A list that is sorted again under a person's pointer or eyes
 * puts another record where the one they were reading was. While held, each row keeps its place and shows its new values; a row
 * that has arrived, would move, or no longer passes the filter waits, and is counted, until the hold ends. A row the consumer
 * has taken out of `rows` leaves at once: there is nothing left to show.
 */

type Entry<Row> = { row: Row; id: string };

/** What ending the hold would do: rows that would appear, change place, and leave because the filter no longer lets them through. */
export type PendingRows = { added: number; moved: number; leaving: number };

/** The order being held: the ids in place, and what the person had asked for (sort, filter) when it was taken. */
export type HeldOrder = { key: string; ids: string[] };

export const NOTHING_PENDING: PendingRows = { added: 0, moved: 0, leaving: 0 };

/**
 * The entries to show. `live` is what the grid would show with no hold (filtered and sorted), `all` every entry. `key` stands for
 * what the person asked for: when they sort or search, the new order applies at once and is what is held from then on. With no
 * held row left to show (a first load, or every row replaced) the live order is taken, so a held grid is never empty for
 * nothing. Give back the returned `held` on the next call.
 */
export function holdEntries<Row, E extends Entry<Row>>(options: {
    hold: boolean;
    key: string;
    held: HeldOrder | null;
    live: E[];
    all: E[];
}): { entries: E[]; held: HeldOrder | null; pending: PendingRows } {
    const { hold, key, held, live, all } = options;
    if (!hold) return { entries: live, held: null, pending: NOTHING_PENDING };
    const byId = new Map(all.map((entry) => [entry.id, entry]));
    const kept = held && held.key === key ? held.ids.filter((id) => byId.has(id)) : [];
    if (kept.length === 0)
        return {
            entries: live,
            held: { key, ids: live.map((entry) => entry.id) },
            pending: NOTHING_PENDING,
        };
    const place = new Map(kept.map((id, index) => [id, index]));
    const staying = live.map((entry) => place.get(entry.id)).filter((at) => at !== undefined);
    return {
        entries: kept.map((id) => byId.get(id)!),
        held: { key, ids: kept },
        pending: {
            added: live.length - staying.length,
            moved: staying.length - longestRise(staying),
            leaving: kept.length - staying.length,
        },
    };
}

/** The length of the longest increasing run (not necessarily adjacent): the most rows that can stay put while the rest move. */
function longestRise(places: readonly number[]): number {
    const tails: number[] = [];
    for (const place of places) {
        let low = 0;
        let high = tails.length;
        while (low < high) {
            const middle = (low + high) >> 1;
            if (tails[middle] < place) low = middle + 1;
            else high = middle;
        }
        tails[low] = place;
    }
    return tails.length;
}
