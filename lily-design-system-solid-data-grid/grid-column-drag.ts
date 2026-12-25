/** A reorder belongs to this grid and to the header that actually started it.
 * A drop outside the grid still dispatches dragend on the source header. */
export function createGridColumnDrag() {
    let active: { id: string; source: HTMLElement; start: DragEvent } | undefined;

    function stop(): void {
        active?.source.removeEventListener("dragend", stop);
        active = undefined;
    }

    function start(id: string, event: DragEvent, source: HTMLElement): void {
        stop();
        // Links or images inside a custom header can have their own native drag.
        if (event.target !== source || !source.draggable || event.defaultPrevented) return;
        event.dataTransfer?.setData("text/plain", id);
        active = { id, source, start: event };
        source.addEventListener("dragend", stop);
    }

    function over(event: {
        currentTarget: EventTarget | null;
        preventDefault(): void;
    }): string | undefined {
        const target = event.currentTarget as HTMLElement;
        if (
            !active ||
            active.start.defaultPrevented ||
            !active.source.isConnected ||
            !active.source.draggable ||
            !target.draggable ||
            !target.isConnected
        )
            return;
        event.preventDefault();
        return active.id;
    }

    function drop(event: Parameters<typeof over>[0]): string | undefined {
        const id = over(event);
        stop();
        return id;
    }

    return { start, over, drop, stop };
}
