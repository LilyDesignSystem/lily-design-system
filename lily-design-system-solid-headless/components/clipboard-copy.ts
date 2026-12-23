/** One controller per button. A write already dispatched to the browser cannot
 * be revoked, but only the latest activation can start a write or report it. */
export function createClipboardCopy(setCopied: (copied: boolean) => void) {
    let request = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function cancel() {
        request++;
        clearTimeout(timer);
        timer = undefined;
    }

    async function copy(options: {
        source: () => string | Promise<string> | undefined;
        duration?: number;
        write?: (text: string) => Promise<void>;
        success?: () => void;
        failure?: (error: unknown) => void;
        fallback?: () => void;
        active?: () => boolean;
    }): Promise<void> {
        cancel();
        const current = request;
        const live = () => current === request && (options.active?.() ?? true);
        setCopied(false);
        const duration = options.duration ?? 2000;
        try {
            checkClipboardDuration(duration);
            // Keep a synchronous provider and write in the same user activation.
            const value = options.source();
            const text = typeof value === "string" ? value : await value;
            if (!live()) return;
            if (typeof text !== "string")
                throw new TypeError(
                    "ClipboardCopyButton requires text or a copy function returning text",
                );
            if (options.write) await options.write(text);
            else await navigator.clipboard.writeText(text);
        } catch (error) {
            if (!live()) return;
            try {
                options.fallback?.();
            } catch {
                // Selection is best effort. Keep the original copy error.
            }
            if (live()) options.failure?.(error);
            return;
        }
        if (!live()) return;
        setCopied(true);
        // Arm the timer before calling consumer code that may unmount or copy again.
        timer = setTimeout(() => setCopied(false), duration);
        options.success?.();
    }

    return { copy, cancel };
}

/** Browser timeouts use a signed 32-bit delay. Reject values that would wrap. */
export function checkClipboardDuration(duration: number): void {
    if (!Number.isFinite(duration) || duration < 0 || duration > 2147483647)
        throw new RangeError(
            "ClipboardCopyButton duration must be a number of milliseconds between 0 and 2147483647",
        );
}
