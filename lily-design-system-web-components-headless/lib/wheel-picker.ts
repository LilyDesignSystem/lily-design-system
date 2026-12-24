/**
 * Keyboard model for a wheel picker: a single-select listbox where the selection follows the cursor (APG listbox, "selection
 * follows focus"), so moving the cursor IS choosing. Pure and framework-neutral, tested without a browser.
 *
 * Disabled options are skipped by every move. Arrows wrap only when `loop` is set; Home, End, PageUp and PageDown never wrap.
 */

export interface WheelOption {
    value: string;
    label: string;
    disabled?: boolean;
}

export type WheelMoveKey = "ArrowUp" | "ArrowDown" | "Home" | "End" | "PageUp" | "PageDown";

export const WHEEL_MOVE_KEYS: readonly string[] = [
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
    "PageUp",
    "PageDown",
];

/** The axis the options run along. Vertical (the default) moves with ArrowUp / ArrowDown, horizontal with ArrowLeft / ArrowRight. */
export type WheelOrientation = "vertical" | "horizontal";

/**
 * The move a physical key makes on a wheel of this orientation, or undefined when the key does not move it. Horizontal wheels move
 * with ArrowLeft / ArrowRight, swapped when `rtl`, so the arrow always points the way the cursor goes; their ArrowUp / ArrowDown are
 * left to the page. Home, End, PageUp and PageDown move a wheel of either orientation.
 */
export function wheelMoveKey(
    key: string,
    orientation: WheelOrientation = "vertical",
    rtl: boolean = false,
): WheelMoveKey | undefined {
    if (key === "Home" || key === "End" || key === "PageUp" || key === "PageDown") return key;
    if (orientation === "horizontal") {
        if (key === "ArrowRight") return rtl ? "ArrowUp" : "ArrowDown";
        if (key === "ArrowLeft") return rtl ? "ArrowDown" : "ArrowUp";
        return undefined;
    }
    return key === "ArrowDown" || key === "ArrowUp" ? key : undefined;
}

export type WheelPickerReason = "current" | "pageSize" | "middles" | "centre";

/** Thrown for an input that is malformed or out of range: invalid data is an error, never clamped or skipped. */
export class WheelPickerError extends RangeError {
    readonly reason: WheelPickerReason;
    constructor(reason: WheelPickerReason, message: string) {
        super(`wheel-picker: ${message}`);
        this.name = "WheelPickerError";
        this.reason = reason;
    }
}

/** `current` must be -1 (none) or an option's index. */
function checkCurrent(current: number, length: number): void {
    if (!Number.isInteger(current) || current < -1 || current >= length) {
        throw new WheelPickerError(
            "current",
            `current ${String(current)} is not -1 or an option of ${length}`,
        );
    }
}

/**
 * The enabled option nearest the middle of the list, for a wheel that has stopped scrolling, or -1 when none is enabled.
 * `middles` holds each option's middle along the scrolling axis and `centre` the list's, in the same coordinates (for
 * example from getBoundingClientRect). A tie goes to the earlier option. `middles` must have one finite number per option and
 * `centre` must be finite, or it throws a WheelPickerError.
 */
export function wheelIndexNearest(
    options: readonly WheelOption[],
    middles: readonly number[],
    centre: number,
): number {
    if (!Number.isFinite(centre))
        throw new WheelPickerError("centre", `centre ${String(centre)} is not a finite number`);
    // findIndex also visits missing coordinates in sparse arrays.
    if (middles.length !== options.length || middles.findIndex((n) => !Number.isFinite(n)) !== -1) {
        throw new WheelPickerError(
            "middles",
            `middles must be ${options.length} finite numbers, one per option`,
        );
    }
    let best = -1;
    let bestDistance = Infinity;
    options.forEach((option, index) => {
        if (option.disabled) return;
        const distance = Math.abs(middles[index] - centre);
        // Finite coordinates can still overflow on subtraction. Two
        // overflowing middles must both be across zero from the centre.
        if (
            best === -1 ||
            distance < bestDistance ||
            (distance === Infinity &&
                bestDistance === Infinity &&
                Math.abs(middles[index]) < Math.abs(middles[best]))
        ) {
            best = index;
            bestDistance = distance;
        }
    });
    return best;
}

/**
 * How long a wheel waits after its last wheel, `scroll` or `scrollend` event before it counts as settled. `scrollend` alone is
 * not enough: Firefox fires it after each notch of a mouse wheel and each step of a trackpad (tasks.md P96-T56).
 */
export const WHEEL_SCROLL_SETTLE_MS = 150;

export interface WheelScrollWatch {
    /** The options, read when the wheel settles. */
    options: () => readonly WheelOption[];
    /** The selected index, or -1. */
    selected: () => number;
    orientation: () => WheelOrientation;
    /** A disabled wheel ignores scrolling. */
    disabled: () => boolean;
    /** Choose this index, as a key or a click would (a no-op when it is already chosen). */
    choose: (index: number) => void;
    /** Scroll the chosen option back to the centre. */
    recentre: () => void;
}

/**
 * Scrolling chooses (spec/detent-lessons, P26-T1). When the user turns `list` (a wheel, a touch, the scroll bar) and it settles
 * (WHEEL_SCROLL_SETTLE_MS after its last wheel, `scroll` or `scrollend` event), choose the enabled option
 * nearest the middle, or re-centre the chosen one if the wheel came to rest elsewhere, such as on a disabled option. A scroll
 * with no gesture before it, such as the component's own centring, chooses nothing, so a list whose ends cannot reach the middle
 * never overrides a key or a click. Call cancel() on a completed form reset to discard pending motion.
 * Calling the returned function also removes the listeners.
 */
export function watchWheelScroll(list: HTMLElement, watch: WheelScrollWatch) {
    let wheelEvent: Event | undefined;
    let turned = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Settle a quiet spell after the last wheel, scroll or scrollend event, never at once: Firefox fires scrollend after each
    // notch of a wheel and each step of a trackpad, so settling there reported every option the wheel passed.
    const rest = (): void => {
        if (!turned) return;
        clearTimeout(timer);
        timer = setTimeout(settle, WHEEL_SCROLL_SETTLE_MS);
    };
    const cancel = (): void => {
        turned = false;
        wheelEvent = undefined;
        clearTimeout(timer);
    };
    const gesture = (): void => {
        cancel();
        turned = !watch.disabled();
    };
    const wheeled = (event: Event & { ctrlKey?: boolean }): void => {
        // Browsers deliver pinch zoom as Ctrl+wheel. A listener later
        // in the dispatch can also cancel a wheel before it scrolls.
        cancel();
        if (event.ctrlKey || event.defaultPrevented || watch.disabled()) return;
        turned = true;
        wheelEvent = event;
        rest();
    };
    const settle = (): void => {
        const prevented = wheelEvent?.defaultPrevented;
        cancel();
        if (prevented || watch.disabled()) return;
        const horizontal = watch.orientation() === "horizontal";
        const box = list.getBoundingClientRect();
        const centre = horizontal ? box.left + box.width / 2 : box.top + box.height / 2;
        // Match click handling. A partial render has no reliable mapping
        // from row positions to values, so wait for a new gesture.
        const rows = list.querySelectorAll<HTMLElement>(':scope > [role="option"]');
        const options = watch.options();
        if (rows.length !== options.length) return;
        const middles = Array.from(rows, (el) => {
            const row = el.getBoundingClientRect();
            return horizontal ? row.left + row.width / 2 : row.top + row.height / 2;
        });
        const index = wheelIndexNearest(options, middles, centre);
        if (index < 0) return;
        if (index !== watch.selected()) watch.choose(index);
        else if (Math.abs(middles[index] - centre) > 1) watch.recentre();
    };
    const events: [string, (event: Event) => void][] = [
        ["wheel", wheeled],
        ["touchstart", gesture],
        ["pointerdown", gesture],
        ["click", cancel],
        ["keydown", cancel],
        ["scroll", rest],
        ["scrollend", rest],
    ];
    for (const [type, handler] of events) list.addEventListener(type, handler, { passive: true });
    const dispose = () => {
        cancel();
        for (const [type, handler] of events) list.removeEventListener(type, handler);
    };
    return Object.assign(dispose, { cancel });
}

/** Whether an element is in right-to-left text: the nearest `dir` attribute says "rtl". */
export function isWheelRtl(element: Element): boolean {
    return element.closest("[dir]")?.getAttribute("dir")?.toLowerCase() === "rtl";
}

export interface WheelMoveOptions {
    /** Arrow keys wrap from the last enabled option to the first and back. Default false. */
    loop?: boolean;
    /** Enabled options PageUp / PageDown move by. Default 5. */
    pageSize?: number;
}

/** Indexes of the options that can be selected. */
function enabledIndexes(options: readonly WheelOption[]): number[] {
    const out: number[] = [];
    options.forEach((o, i) => {
        if (!o.disabled) out.push(i);
    });
    return out;
}

/**
 * The index to select after `key`, or -1 when no option can be selected. `current` is the selected index, or -1 for none.
 * With nothing selected, ArrowDown / PageDown / Home choose the first enabled option and ArrowUp / PageUp / End the last.
 * `pageSize` is 5 when not given; a `current` out of range, or a `pageSize` that is not a positive whole number, throws a
 * WheelPickerError.
 */
export function nextWheelIndex(
    options: readonly WheelOption[],
    current: number,
    key: WheelMoveKey,
    move: WheelMoveOptions = {},
): number {
    checkCurrent(current, options.length);
    const pageSize = move.pageSize ?? 5;
    if (!Number.isInteger(pageSize) || pageSize < 1) {
        throw new WheelPickerError(
            "pageSize",
            `pageSize ${String(pageSize)} is not a positive whole number`,
        );
    }
    const enabled = enabledIndexes(options);
    if (enabled.length === 0) return -1;
    const first = enabled[0];
    const last = enabled[enabled.length - 1];
    const position = enabled.indexOf(current);

    if (key === "Home") return first;
    if (key === "End") return last;
    if (position === -1) return key === "ArrowDown" || key === "PageDown" ? first : last;

    switch (key) {
        case "ArrowDown":
            return position + 1 < enabled.length
                ? enabled[position + 1]
                : move.loop
                  ? first
                  : current;
        case "ArrowUp":
            return position > 0 ? enabled[position - 1] : move.loop ? last : current;
        case "PageDown":
            return enabled[Math.min(enabled.length - 1, position + pageSize)];
        case "PageUp":
            return enabled[Math.max(0, position - pageSize)];
    }
}

/** Lower-case and strip diacritics so "é" is typed with "e". */
function fold(text: string): string {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
}

export const WHEEL_TYPEAHEAD_RESET_MS = 700;

export interface WheelTypeahead {
    prefix: string;
    at: number;
}

/** The prefix after `key` at time `now`: it grows while presses are within the reset time, else starts over. */
export function nextWheelPrefix(
    previous: WheelTypeahead,
    key: string,
    now: number,
    resetMs: number = WHEEL_TYPEAHEAD_RESET_MS,
): WheelTypeahead {
    const continuing = previous.prefix !== "" && now >= previous.at && now - previous.at <= resetMs;
    return { prefix: (continuing ? previous.prefix : "") + key, at: now };
}

interface WheelKeyEvent {
    key: string;
    ctrlKey?: boolean;
    altKey?: boolean;
    metaKey?: boolean;
    defaultPrevented?: boolean;
    isComposing?: boolean;
    keyCode?: number;
    nativeEvent?: { isComposing?: boolean; keyCode?: number };
}

/** Let the browser and input method finish handling their own keys. */
export function ignoreWheelKey(event: WheelKeyEvent): boolean {
    return Boolean(
        event.defaultPrevented ||
        event.isComposing ||
        event.nativeEvent?.isComposing ||
        event.keyCode === 229 ||
        event.nativeEvent?.keyCode === 229 ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey,
    );
}

/** Whether a key press is a type-ahead character: one printable character other than space, no Ctrl, Alt or Meta. */
export function isWheelTypeaheadKey(event: WheelKeyEvent): boolean {
    return !ignoreWheelKey(event) && /^[^\p{Cc}\p{Cf}\p{Cs} ]$/u.test(event.key.normalize("NFC"));
}

/** A completed reset can still be waiting for its deferred callback. Start
 * the next move from the original selection and discard the old prefix.
 * An unmatched prefix leaves a pending reset in effect, including when
 * the original value no longer appears among the options. */
export function wheelKeyStep(
    event: WheelKeyEvent & { preventDefault(): void },
    options: readonly WheelOption[],
    current: number,
    previous: WheelTypeahead,
    config: WheelMoveOptions & {
        orientation: WheelOrientation;
        list: Element;
        takeReset: () => boolean;
        initialIndex: () => number;
    },
) {
    if (ignoreWheelKey(event)) return;
    const move = wheelMoveKey(event.key, config.orientation, isWheelRtl(config.list));
    if (!move && !isWheelTypeaheadKey(event)) return;
    const reset = config.takeReset();
    const start = reset ? config.initialIndex() : current;
    const empty = { prefix: "", at: 0 };
    if (move) {
        event.preventDefault();
        return { index: nextWheelIndex(options, start, move, config), typeahead: empty, reset };
    }
    const typeahead = nextWheelPrefix(reset ? empty : previous, event.key, Date.now());
    return { index: wheelTypeaheadIndex(options, start, typeahead.prefix), typeahead, reset };
}

/** Resolve clicks against this list's own options, including clicks on a nested label. */
export function wheelClickIndex(
    event: { target: EventTarget | null; defaultPrevented: boolean },
    list: Element,
): number {
    if (event.defaultPrevented) return -1;
    const option = (event.target as Element | null)?.closest?.('[role="option"]');
    if (!option || option.parentElement !== list || option.getAttribute("aria-disabled") === "true")
        return -1;
    return Array.from(list.querySelectorAll(':scope > [role="option"]')).indexOf(option);
}

/**
 * The enabled option to move to for the typed `prefix`, or -1. Searches from the option after `current` and wraps; a prefix of one
 * repeated letter ("ss") counts as that single letter, so pressing it again steps through the options that start with it. A
 * `current` that is not -1 or an option's index throws a WheelPickerError.
 */
export function wheelTypeaheadIndex(
    options: readonly WheelOption[],
    current: number,
    prefix: string,
): number {
    checkCurrent(current, options.length);
    // Fold each initial separately so a Hangul syllable can cycle even when it folds to several Jamo.
    const initials = Array.from(prefix.normalize("NFC"), fold).filter(Boolean);
    if (initials.length === 0 || options.length === 0) return -1;
    const cycle = initials.every((initial) => initial === initials[0]);
    const needle = cycle ? initials[0] : fold(prefix);
    const startOffset = cycle ? 1 : 0;
    const from = current === -1 ? -startOffset : current;
    for (let step = 0; step < options.length; step++) {
        const index = (from + startOffset + step + options.length) % options.length;
        const option = options[index];
        if (!option.disabled && fold(option.label).startsWith(needle)) return index;
    }
    return -1;
}
