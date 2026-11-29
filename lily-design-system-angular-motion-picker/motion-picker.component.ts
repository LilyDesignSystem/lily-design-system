import { NgTemplateOutlet } from "@angular/common";
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    computed,
    contentChild,
    Directive,
    effect,
    ElementRef,
    inject,
    input,
    model,
    output,
    signal,
    TemplateRef,
    viewChild,
} from "@angular/core";
import { IconButton, Listbox } from "@lilydesignsystem/angular-headless";

/**
 * Default button icon: a bundled SVG (two pause bars), not a Unicode
 * character. Reversed 2026-09-16 from the font-dependent-glyph
 * convention (was U+23F8 PAUSE SIGN + U+FE0E, exported as `PAUSE_SIGN`
 * — removed, not renamed). "Stop the moving parts" still reads
 * directly from two bars; a bundled outline SVG matches the other four
 * picker icons as one consistent visual family regardless of the
 * consumer's fonts.
 */

/** Context passed to a custom icon `<ng-template>` (the button icon). */
export type ChildArgs = {
    /** Currently selected motion slug. */
    value: string;
    /** Is the listbox open? */
    open: boolean;
    /** Resolve a slug to its display label. */
    labelFor: (motion: string) => string;
};

/**
 * Resolve a motion slug to its display label: each hyphen-separated
 * word title-cased, so a slug like "no-preference" renders as
 * "No Preference". Mirrors `sizeName` in text-size-picker and
 * `themeName` in theme-picker.
 */
export function motionName(motion: string): string {
    return motion
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

/**
 * True when the platform reports a preference for reduced motion.
 * SSR-safe: `window`/`matchMedia` are absent on the server, so this
 * resolves to `false` there and the client re-derives it on mount.
 */
export function prefersReducedMotion(): boolean {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return false;
    }
    try {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
        return false;
    }
}

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextMotionPickerId(): string {
    uid += 1;
    return `motion-picker-${uid}`;
}

/**
 * Optional marker for the projected icon template. Gives consumers typed
 * `let-` variables:
 *
 * ```html
 * <lily-motion-picker ...>
 *   <ng-template lilyMotionPickerIcon let-args>{{ args.labelFor(args.value) }}</ng-template>
 * </lily-motion-picker>
 * ```
 *
 * The component queries any projected `<ng-template>`, so the marker is
 * for type-checking and readability, not for matching.
 */
@Directive({
    selector: "ng-template[lilyMotionPickerIcon]",
    standalone: true,
})
export class MotionPickerIcon {
    static ngTemplateContextGuard(
        _dir: MotionPickerIcon,
        _ctx: unknown,
    ): _ctx is ChildArgs & { $implicit: ChildArgs } {
        return true;
    }
}

/**
 * MotionPicker — `data-motion` reduced-motion picker.
 *
 * Renders an icon button that opens a WAI-ARIA APG listbox of motion
 * slugs. On every change the component sets `data-motion="{slug}"` on
 * the document root (or on a consumer-supplied target), with optional
 * `localStorage` persistence. Its initial value defers to the
 * platform's `(prefers-reduced-motion: reduce)` media query before
 * falling back to a fixed default — the one behaviour difference from
 * its `theme-picker`/`text-size-picker` siblings. Ships no CSS; the
 * consumer decides what `[data-motion="reduce"]` actually suppresses.
 * See `spec/index.md` for the full contract.
 */
@Component({
    selector: "lily-motion-picker",
    standalone: true,
    imports: [NgTemplateOutlet, IconButton, Listbox],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        "(document:click)": "onDocumentClick($event)",
    },
    template: `
    <div
      #rootEl
      class="motion-picker {{ className() }}"
      (focusout)="onRootFocusOut($event)"
    >
      <input type="hidden" [name]="name()" [value]="value()" />

      <lily-icon-button
        [disabled]="disabled()"
        #buttonEl
        [label]="label()"
        baseClass="motion-picker-button"
        ariaHaspopup="listbox"
        [ariaExpanded]="open()"
        [ariaControls]="listId"
        (click)="toggle(); hoverButton.set(false)"
        (mouseenter)="onTooltipButtonEnter()"
        (mouseleave)="hoverButton.set(false)"
        (focusin)="onTooltipButtonFocusIn()"
        (focusout)="onTooltipButtonFocusOut()"
        (keydown)="onButtonKeydown($event); onTooltipKeydown($event)"
      >
        @if (iconTemplate(); as tpl) {
          <ng-container
            [ngTemplateOutlet]="tpl"
            [ngTemplateOutletContext]="childContext()"
          />
        } @else {
          <svg
            class="motion-picker-icon"
            viewBox="0 0 16 16"
            width="1.05rem"
            height="1.05rem"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M5 3v10M11 3v10" />
          </svg>
        }
      </lily-icon-button>

      <!-- Purely visual: the same text is already the button's aria-label,
           so it is not wired with aria-describedby (that would announce
           the name twice). -->
      <div
        class="motion-picker-tooltip"
        role="tooltip"
        [id]="tooltipId"
        [attr.hidden]="tooltipVisible() ? null : ''"
        (mouseenter)="hoverTooltip.set(true)"
        (mouseleave)="hoverTooltip.set(false)"
      >{{ label() }}</div>

      <lily-listbox
        #listEl
        [label]="label()"
        baseClass="motion-picker-list"
        [elementId]="listId"
        navigation="active-descendant"
        [clamp]="true"
        [typeahead]="true"
        [pageSize]="10"
        [(activeIndex)]="activeIndex"
        [hidden]="!open()"
        (activate)="choose($event)"
        (escape)="closeList()"
        (tabOut)="onListTabOut()"
      >
        @for (motion of motions(); track motion; let i = $index) {
          <li
            class="motion-picker-option"
            [id]="optionId(i)"
            role="option"
            [attr.aria-selected]="motion === value()"
            [attr.data-active]="i === activeIndex() ? '' : null"
            (click)="choose(i)"
          >
            {{ labelFor(motion) }}
          </li>
        }
      </lily-listbox>
    </div>
  `,
})
export class MotionPicker {
    readonly label = input.required<string>();
    readonly motions = input.required<string[]>();
    readonly value = model<string>("");
    readonly defaultValue = input<string>("");
    readonly storageKey = input<string>("");
    readonly name = input<string>("motion");
    readonly target = input<HTMLElement | null>(null);
    readonly motionLabels = input<Record<string, string>>({});
    readonly className = input<string>("");
    readonly motionChange = output<string>();

    /** Projected icon template; replaces the default icon when supplied. */
    protected readonly iconTemplate = contentChild(TemplateRef);

    private readonly rootRef = viewChild.required<ElementRef<HTMLDivElement>>("rootEl");
    // Angular resolves a template-ref-variable on a component tag to the
    // component INSTANCE by default (not its ElementRef) — exactly what's
    // needed to call the headless components' own public `focus()` methods.
    private readonly buttonRef = viewChild.required<IconButton>("buttonEl");
    private readonly listRef = viewChild.required<Listbox>("listEl");

    private readonly baseId = nextMotionPickerId();
    protected readonly listId = `${this.baseId}-list`;

    /** Is the popup open? Two-way bindable: `[(open)]`; `openChange` fires for each change. */
    readonly open = model<boolean>(false);
    /** Disables the button; an open popup closes. */
    readonly disabled = input<boolean>(false);
    private readonly closeWhenDisabled = effect(() => {
        if (this.disabled() && this.open()) this.open.set(false);
    });

    // Tooltip: shown while the pointer is over the button or the tooltip
    // itself (hoverable, WCAG 1.4.13) or while the button has keyboard
    // focus; Escape dismisses it without moving focus; never shown while
    // the popup is open, since the popup then explains the control.
    protected readonly tooltipId = `${this.baseId}-tooltip`;
    protected readonly hoverButton = signal(false);
    protected readonly hoverTooltip = signal(false);
    protected readonly focusButton = signal(false);
    protected readonly dismissed = signal(false);
    protected readonly tooltipVisible = computed(
        () =>
            !this.open() &&
            !this.dismissed() &&
            (this.hoverButton() || this.hoverTooltip() || this.focusButton()),
    );

    protected onTooltipButtonEnter(): void {
        this.hoverButton.set(true);
        this.dismissed.set(false);
    }

    protected onTooltipButtonFocusIn(): void {
        // Keyboard focus only: a mouse click also focuses the button in
        // Chromium, and the tooltip should not stick after a click.
        try {
            this.focusButton.set(this.buttonRef().element?.matches(":focus-visible") ?? false);
        } catch {
            this.focusButton.set(true); // engine without :focus-visible — err towards showing
        }
    }

    protected onTooltipButtonFocusOut(): void {
        this.focusButton.set(false);
        this.dismissed.set(false);
    }

    protected onTooltipKeydown(event: KeyboardEvent): void {
        if (event.key === "Escape" && this.tooltipVisible()) this.dismissed.set(true);
    }

    // WCAG 1.4.13 "dismissable": while the tooltip is visible, Escape works
    // wherever focus is (hover-only tooltips have focus elsewhere). The
    // listener exists only while visible; the effect cleanup removes it on
    // hide and on destroy. No preventDefault/stopPropagation, focus untouched.
    private readonly tooltipEscapeListener = effect((onCleanup) => {
        if (!this.tooltipVisible() || typeof document === "undefined") return;
        const onKey = (event: KeyboardEvent): void => {
            if (event.key === "Escape") this.dismissed.set(true);
        };
        document.addEventListener("keydown", onKey);
        onCleanup(() => document.removeEventListener("keydown", onKey));
    });
    protected readonly activeIndex = signal(-1);

    protected readonly childContext = computed(() => {
        const args: ChildArgs = {
            value: this.value(),
            open: this.open(),
            labelFor: (motion: string) => this.labelFor(motion),
        };
        return { $implicit: args, ...args };
    });

    private initialised = false;

    // Stored only when the choice changes (tasks.md P48-T14b), as the theme picker: the starting value is not written, so a
    // first visit stores nothing until the person chooses.
    private keptValue = "";

    private keepChoice(choice: string): void {
        if (choice === this.keptValue) return;
        this.keptValue = choice;
        const sk = this.storageKey();
        if (sk) {
            try {
                localStorage.setItem(sk, choice);
            } catch {
                // ignore quota / privacy errors
            }
        }
    }

    constructor() {
        effect(() => {
            const current = this.value();

            if (!this.initialised) {
                this.initialised = true;
                let initial = current;

                const sk = this.storageKey();
                if (!initial && sk) {
                    try {
                        const stored =
                            typeof localStorage !== "undefined" ? localStorage.getItem(sk) : null;
                        if (stored && this.motions().includes(stored)) initial = stored;
                    } catch {
                        // ignore privacy errors
                    }
                }

                if (!initial) {
                    // Unlike text-size-picker's "medium" default, motion has a
                    // real external signal to defer to: the platform's own
                    // (prefers-reduced-motion: reduce) media query.
                    const motions = this.motions();
                    const dv = this.defaultValue();
                    const osPreferred = prefersReducedMotion() ? "reduce" : "no-preference";
                    initial =
                        dv ||
                        (motions.includes(osPreferred) ? osPreferred : undefined) ||
                        motions[0] ||
                        "";
                }

                this.keptValue = initial;

                if (initial && initial !== current) {
                    this.value.set(initial);
                    return;
                }
            }

            if (current) this.applyMotion(current);
        });
    }

    protected optionId(index: number): string {
        return `${this.baseId}-option-${index}`;
    }

    labelFor(motion: string): string {
        const labels = this.motionLabels();
        if (motion in labels) return labels[motion];
        return motionName(motion);
    }

    // ---------------------------------------------------------------
    // Open / close
    // ---------------------------------------------------------------

    /** Under zoneless change detection the signal write that un-hides the
     * list has not reached the DOM when a microtask runs, so focusing the
     * still-hidden list fails silently and Escape lands on the button.
     * Flushing detection first is the Angular equivalent of Svelte's
     * synchronous update (same fix the date-time-picker port recorded). */
    private readonly cdr = inject(ChangeDetectorRef);

    protected toggle(): void {
        if (this.open()) this.closeList();
        else this.openList();
    }

    /** Open the listbox, activating `startIndex` (default: the selection). */
    openList(startIndex?: number): void {
        const selected = this.motions().indexOf(this.value());
        // An empty list has no option to activate; -1 keeps
        // aria-activedescendant off rather than pointing at an id that
        // does not exist.
        this.activeIndex.set(
            this.motions().length === 0 ? -1 : (startIndex ?? (selected >= 0 ? selected : 0)),
        );
        this.open.set(true);
        // Focus moves to the listbox; the active option is conveyed via
        // aria-activedescendant, per the APG listbox pattern.
        this.cdr.detectChanges();
        queueMicrotask(() => {
            this.listRef().focus({ preventScroll: true });
            this.scrollActiveIntoView();
        });
    }

    /** Close the listbox; `refocus` returns focus to the button. */
    closeList(refocus = true): void {
        if (!this.open()) return;
        this.open.set(false);
        this.activeIndex.set(-1);
        if (refocus) queueMicrotask(() => this.buttonRef().focus({ preventScroll: true }));
    }

    protected choose(index: number): void {
        const slug = this.motions()[index];
        if (slug) this.value.set(slug);
        this.closeList();
    }

    private scrollActiveIntoView(): void {
        const i = this.activeIndex();
        if (i < 0) return;
        // getElementById rather than reaching into the composed Listbox's
        // DOM: Listbox exposes behaviour (focus()) and state (activeIndex),
        // not its rendered children, the same "consumer owns the option
        // elements" division of responsibility the headless component
        // documents for itself.
        const el = document.getElementById(this.optionId(i));
        // jsdom does not implement scrollIntoView; call it only if present.
        el?.scrollIntoView?.({ block: "nearest" });
    }

    // Arrow/Home/End/PageUp/PageDown/typeahead/Escape/Tab keyboard handling
    // inside the open list is owned by the composed `lily-listbox`'s
    // `navigation="active-descendant"` mode (see
    // @lilydesignsystem/angular-headless); this component only decides
    // what open/close/choose/scroll mean, and keeps the highlighted option
    // in view whenever activeIndex changes.
    private readonly scrollOnActiveIndexChange = effect(() => {
        this.activeIndex();
        this.scrollActiveIntoView();
    });

    // ---------------------------------------------------------------
    // Keyboard
    // ---------------------------------------------------------------

    protected onButtonKeydown(event: KeyboardEvent): void {
        switch (event.key) {
            case "ArrowDown":
            case "Enter":
            case " ":
                event.preventDefault();
                this.openList();
                break;
            case "ArrowUp":
                event.preventDefault();
                this.openList(this.motions().length - 1);
                break;
        }
    }

    /** `lily-listbox` Tab handling never prevents the key — focus goes to
     * the button FIRST so the browser's default Tab move computes from
     * the picker's position rather than from <body> (hiding the focused
     * list drops focus there, and the browser would otherwise compute the
     * default Tab move from the top of the document). */
    protected onListTabOut(): void {
        this.buttonRef().focus({ preventScroll: true });
        this.closeList(false);
    }

    protected onRootFocusOut(event: FocusEvent): void {
        const next = event.relatedTarget as Node | null;
        if (next && this.rootRef().nativeElement.contains(next)) return;
        this.closeList(false);
    }

    protected onDocumentClick(event: Event): void {
        if (!this.open()) return;
        const t = event.target as Node | null;
        if (t && !this.rootRef().nativeElement.contains(t)) this.closeList(false);
    }

    // ---------------------------------------------------------------
    // Apply
    // ---------------------------------------------------------------

    private applyMotion(slug: string): void {
        if (typeof document === "undefined" || !slug) return;
        (this.target() ?? document.documentElement).setAttribute("data-motion", slug);

        this.keepChoice(slug);
        this.motionChange.emit(slug);
    }
}
