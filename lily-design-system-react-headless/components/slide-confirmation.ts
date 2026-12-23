// A confirmation requires a new press or one continuous drag across the track.
// Both framework adapters call the consumer's handler before passing the event here.
import { slideBlocked, slidePosition, slideRtl, type SlideKey } from "./slide-keys";

type Pointer = Pick<
    PointerEvent,
    "clientX" | "clientY" | "pointerId" | "isPrimary" | "button" | "defaultPrevented"
> & { currentTarget: HTMLButtonElement };
type Key = SlideKey & { currentTarget: HTMLButtonElement };

function progress(event: Pointer, rtl: boolean) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - left) / width,
        y = (event.clientY - top) / height;
    if (!(width > 0 && height > 0 && x >= 0 && x <= 1 && y >= 0 && y <= 1)) return;
    // Test both end zones before mirroring to keep the 90% boundary symmetric.
    if (x <= 0.1) return rtl ? 100 : 0;
    if (x >= 0.9) return rtl ? 0 : 100;
    const percent = Math.round(((rtl ? 1 - x : x) - 0.1) * 125);
    return Math.max(1, Math.min(99, percent));
}

export function createSlideConfirmation(render: (percent: number) => void) {
    let position = 0;
    let drag: { button: HTMLButtonElement; id: number; rtl: boolean } | undefined;

    function update(next: number) {
        position = next;
        render(next);
    }
    function releaseCapture() {
        const active = drag;
        drag = undefined;
        if (active?.button.hasPointerCapture?.(active.id))
            active.button.releasePointerCapture(active.id);
    }
    function reset() {
        releaseCapture();
        update(0);
    }
    function cancel(id: number) {
        if (drag?.id === id) reset();
    }
    function begin(event: Pointer) {
        // A mouse may reuse its id after a release elsewhere. A fresh down
        // ends that gesture even if the new press is cancelled or off target.
        cancel(event.pointerId);
        const button = event.currentTarget;
        if (
            event.defaultPrevented ||
            drag ||
            !event.isPrimary ||
            event.button !== 0 ||
            slideBlocked(button)
        )
            return;
        const rtl = slideRtl(button);
        if (progress(event, rtl) !== 0) return;
        try {
            button.setPointerCapture?.(event.pointerId);
        } catch (error) {
            // A pointer can end while a consumer handles pointerdown.
            if (
                error &&
                typeof error === "object" &&
                "name" in error &&
                error.name === "NotFoundError"
            )
                return;
            throw error;
        }
        drag = { button, id: event.pointerId, rtl };
        update(0);
    }
    function move(event: Pointer) {
        if (drag?.id !== event.pointerId) return;
        if (
            event.defaultPrevented ||
            event.currentTarget !== drag.button ||
            slideBlocked(drag.button)
        )
            return reset();
        update(progress(event, drag.rtl) ?? 0);
    }
    function release(event: Pointer) {
        if (drag?.id !== event.pointerId) return false;
        const complete =
            !event.defaultPrevented &&
            event.currentTarget === drag.button &&
            event.isPrimary &&
            event.button === 0 &&
            !slideBlocked(drag.button) &&
            progress(event, drag.rtl) === 100;
        reset();
        return complete;
    }
    function keyDown(event: Key, step: number) {
        const next = slidePosition(event, event.currentTarget, position, step, !!drag);
        if (next === undefined) return false;
        if (next === 0 || next === 100) reset();
        else update(next);
        return next === 100;
    }
    return { begin, move, release, cancel, keyDown, reset, releaseCapture };
}
