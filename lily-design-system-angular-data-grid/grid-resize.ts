import { isRtl, logicalKey } from "./direction";

const RESIZE_STEP = 16;

/** The separator is its own tab stop. Keep its keys out of grid navigation and only consume horizontal arrows. */
export function resizeByKey(
    event: Pick<KeyboardEvent, "key" | "currentTarget" | "stopPropagation" | "preventDefault">,
    width: number | undefined,
    setWidth: (width: number) => void,
): void {
    event.stopPropagation();
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const key = logicalKey(event.key, isRtl(event.currentTarget as Element));
    setWidth((width ?? 120) + (key === "ArrowRight" ? RESIZE_STEP : -RESIZE_STEP));
}

/** A grid owns at most one column drag. A cancelled drag keeps the last width
 * the user saw. Use the handle's own window so grids inside frames work too. */
export function createGridResize() {
    let detach: (() => void) | undefined;
    const stop = () => detach?.();

    function start(
        event: Pick<PointerEvent, "pointerId" | "clientX" | "button" | "preventDefault">,
        handle: Element,
        width: number | undefined,
        setWidth: (width: number) => void,
        capture: Element = handle,
    ): void {
        const view = handle.ownerDocument.defaultView;
        if (!view || detach || event.button !== 0) return;
        const { pointerId, clientX } = event;
        // A width update can replace the handle while its host still owns capture.
        const direction = isRtl(handle) ? -1 : 1;
        const initial = width ?? (handle.closest("th")?.getBoundingClientRect().width || 120);
        event.preventDefault();
        try {
            capture.setPointerCapture?.(pointerId);
        } catch {
            // The pointer may already have gone away before dispatch reached us.
            return;
        }
        const move = (e: PointerEvent) => {
            if (e.pointerId === pointerId) setWidth(initial + direction * (e.clientX - clientX));
        };
        const end = (e: PointerEvent) => {
            if (e.pointerId === pointerId) stop();
        };
        detach = () => {
            detach = undefined;
            view.removeEventListener("pointermove", move, true);
            view.removeEventListener("pointerup", end, true);
            view.removeEventListener("pointercancel", end, true);
            view.removeEventListener("lostpointercapture", end, true);
            view.removeEventListener("blur", stop);
            if (capture.hasPointerCapture?.(pointerId)) capture.releasePointerCapture(pointerId);
        };
        // Capture phase also sees an end event aimed at the document after removal.
        view.addEventListener("pointermove", move, true);
        view.addEventListener("pointerup", end, true);
        view.addEventListener("pointercancel", end, true);
        view.addEventListener("lostpointercapture", end, true);
        view.addEventListener("blur", stop);
    }
    return { start, stop };
}
