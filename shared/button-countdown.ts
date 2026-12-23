// One countdown per mounted TimerButton. The manual and timed paths share the
// same latch, including when the parent updates the component after activation.
export function countdownSeconds(duration: number): number {
    return Number.isFinite(duration) && duration > 0 ? Math.ceil(duration) : 0;
}

export function buttonCountdown(update: (seconds: number) => void, activate: () => void) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let fired = false;
    let deadline = 0;

    function stop(): void {
        clearTimeout(timer);
        timer = undefined;
    }

    /** Preserve fractional seconds when a custom element is moved. */
    function pause(): number | undefined {
        if (timer === undefined) return undefined;
        stop();
        return Math.max(0, deadline - Date.now()) / 1000;
    }

    function fire(): void {
        if (fired) return;
        fired = true;
        stop();
        update(0);
        activate();
    }

    function start(duration: number, disabled: boolean): () => void {
        stop();
        if (fired) return stop;
        update(countdownSeconds(duration));
        const milliseconds = duration * 1000;
        if (disabled || duration < 0 || !Number.isFinite(milliseconds)) return stop;

        // Schedule only the next change to the displayed seconds. Recompute
        // from the deadline so a delayed task catches up in a single tick.
        deadline = Date.now() + milliseconds;
        function schedule(left: number): void {
            timer = setTimeout(
                () => {
                    const remaining = deadline - Date.now();
                    if (remaining <= 0) return fire();
                    update(Math.ceil(remaining / 1000));
                    schedule(remaining);
                },
                left === 0 ? 0 : left % 1000 || 1000,
            );
        }
        schedule(milliseconds);
        return stop;
    }

    return { start, fire, pause };
}
