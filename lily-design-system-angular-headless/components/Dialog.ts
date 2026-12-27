import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    effect,
    inject,
    input,
    model,
    OnDestroy,
    OnInit,
    output,
    PLATFORM_ID,
    untracked,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { warnMissingName } from "./dev-warning";
import {
    attachBackdropDismiss,
    focusChosen,
    returnTarget,
    type FocusTarget,
} from "./dialog-options";
import { openerOf } from "./dialog-opener";
import { noteReturn, returnPoint } from "./modal-return";
import { popModal, pushModal } from "./modal-stack";

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Shows the host `<dialog>` while `lilyModalDialog` is true (tasks.md P14-T4), shared by Dialog, AlertDialog,
 * FileDialog and TimeoutDialog. With `modal` (the default) it opens with `showModal()`: the top layer, an inert page
 * behind, Tab trapped, and Escape firing `cancel`; otherwise, or where `showModal` is missing (jsdom), with the
 * `open` attribute. Focus moves to the first focusable descendant (as `showModal()` does), else the dialog, and
 * returns to the opener on close, or when the component holding it is removed while it is open (a Drawer, Sheet or
 * SlideOutDrawer renders its dialog only while open, as `[lilyModalDialog]="true"`). The one copy in this catalog
 * (tasks.md P50-T31); the same logic as the Svelte catalog's Dialog/modal.ts.
 */
@Directive({ selector: "dialog[lilyModalDialog]", standalone: true })
export class ModalDialog implements OnDestroy {
    readonly lilyModalDialog = input<boolean>(false);
    readonly modal = input<boolean>(true);
    readonly initialFocus = input<FocusTarget>(undefined);
    readonly returnFocus = input<FocusTarget>(undefined);
    /** The backdrop was clicked; the component decides whether that closes it (tasks.md P85-T16). */
    readonly backdropClick = output<void>();
    private readonly host = inject<ElementRef<HTMLDialogElement>>(ElementRef);
    private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
    private opener: HTMLElement | null = null;
    private stopBackdrop: (() => void) | undefined;

    constructor() {
        effect(() => {
            // Prerendering has no document, and the dialog opens in the browser.
            if (!this.browser) return;
            const node = this.host.nativeElement;
            if (this.lilyModalDialog()) {
                if (node.open) return;
                const from = openerOf(node.ownerDocument);
                this.opener = from;
                noteReturn(node, () => returnTarget(this.returnFocus(), from));
                this.stopBackdrop = attachBackdropDismiss(node, () => this.backdropClick.emit());
                const native = this.modal() && typeof node.showModal === "function";
                if (native) node.showModal();
                else node.setAttribute("open", "");
                // One stack for every modal: the ones beneath are inert, and without showModal the page behind is inert
                // and aria-hidden until the last such modal closes (modal-stack.ts; tasks.md P96-T31).
                if (this.modal()) pushModal(node, native);
                if (
                    !focusChosen(
                        node,
                        untracked(() => this.initialFocus()),
                    ) &&
                    !node.contains(document.activeElement)
                ) {
                    (node.querySelector<HTMLElement>(FOCUSABLE) ?? node).focus();
                }
            } else if (node.open) {
                this.stopBackdrop?.();
                popModal(node);
                const hadFocus = this.hasFocus(node);
                if (typeof node.close === "function") node.close();
                else node.removeAttribute("open");
                this.giveFocusBack(hadFocus);
            }
        });
    }

    ngOnDestroy(): void {
        const node = this.host.nativeElement;
        if (!this.browser) return;
        this.stopBackdrop?.();
        popModal(node);
        if (!node.open) return;
        const hadFocus = this.hasFocus(node);
        if (typeof node.close === "function") node.close();
        else node.removeAttribute("open");
        this.giveFocusBack(hadFocus);
    }

    private giveFocusBack(hadFocus: boolean): void {
        const target = hadFocus
            ? returnPoint(
                  returnTarget(
                      untracked(() => this.returnFocus()),
                      this.opener,
                  ),
              )
            : null;
        this.opener = null;
        if (target && target !== document.body) target.focus();
    }

    // Whether focus is with this dialog (or lost to the page): when another dialog is on top and holds focus, closing
    // the one beneath must leave focus where it is (tasks.md P85-T20).
    private hasFocus(node: HTMLDialogElement): boolean {
        const active = document.activeElement;
        return !active || active === document.body || node.contains(active);
    }
}

/**
 * Dialog — a modal or non-modal dialog window
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `dialog` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook. Opened with `showModal()` when `modal` (ModalDialog);
 * the native `cancel` (Escape) and `close` events keep `open` in step.
 */
@Component({
    selector: "lily-dialog",
    standalone: true,
    template: `<dialog
    class="dialog {{ className() }}"
    tabindex="-1"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    [attr.aria-modal]="modal() ? 'true' : null"
    [lilyModalDialog]="open()"
    [modal]="modal()"
    [initialFocus]="initialFocus()"
    [returnFocus]="returnFocus()"
    (backdropClick)="onBackdrop()"
    (keydown)="onKeydown($event)"
    (cancel)="onCancel($event)"
    (close)="onClose($event)"
  ><ng-content /></dialog>`,
    imports: [ModalDialog],
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dialog implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Whether the dialog is visible. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    /** Whether the dialog is modal (`aria-modal`). */
    readonly modal = input<boolean>(true);
    /**
     * When false, Escape and the native cancel request leave the dialog open, for a mandatory action such as a refresh
     * or sign-in; the caller closes it by setting `open` to false (tasks.md P85-T19).
     */
    readonly dismissible = input<boolean>(true);
    /** Where focus goes on opening, instead of the first focusable element: an element, or a function that finds one. */
    readonly initialFocus = input<FocusTarget>(undefined);
    /** Where focus goes on closing, instead of the element that opened it. */
    readonly returnFocus = input<FocusTarget>(undefined);
    /**
     * Whether a click on the backdrop closes it. Off by default; a press must start and end outside the box, and it never
     * closes when `dismissible` is false (tasks.md P85-T16).
     */
    readonly closeOnBackdrop = input<boolean>(false);
    readonly className = input<string>("");

    protected onBackdrop(): void {
        if (this.closeOnBackdrop() && this.dismissible()) this.open.set(false);
    }

    protected onCancel(event: Event): void {
        event.preventDefault();
        if (this.dismissible()) this.open.set(false);
    }

    // The dialog stays mounted, and close() queues its close event: reopened before that event arrives, the dialog is
    // open again and the late event must not shut it (tasks.md P85-T20).
    protected onClose(event: Event): void {
        if (!(event.currentTarget as HTMLDialogElement).open) this.open.set(false);
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            !popupTakesEscape(event.currentTarget as Element)
        ) {
            event.preventDefault();
            if (this.dismissible()) this.open.set(false);
        }
    }

    ngOnInit(): void {
        warnMissingName("Dialog", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}

/**
 * Whether an open popover inside the dialog takes this Escape (tasks.md P76-T4a). A popover="auto" popup inside a modal,
 * such as a dropdown menu or a popover, is closed by the browser on Escape; the dialog's own Escape handler must then
 * leave the dialog open, so the first Escape closes the popup and only a second one closes the dialog. Where the
 * browser has no Popover API (jsdom) nothing can be popover-open, and `:popover-open` does not parse.
 */
export function popupTakesEscape(dialog: Element): boolean {
    for (const popup of dialog.querySelectorAll("[popover]")) {
        try {
            if (popup.matches(":popover-open")) return true;
        } catch {
            return false;
        }
    }
    return false;
}
