// RecordEditorDialog — the surface a record editor opens in: a modal <dialog>, centred or as a side panel.
//
// It holds no state of the record. It shows the heading, a close button, the body (usually a RecordEditor) and
// optional actions, and it never closes itself: Escape and the close button emit closeRequested with a reason, and
// the caller decides (drop the unsent typing, ask first, or refuse while a write is in flight). Switching
// `placement` keeps the same DOM, so the draft and the focus survive a change of width.
//
// Inputs:
//   open — boolean, two-way [(open)], default false. true calls showModal(); false closes and returns focus.
//   heading — string, REQUIRED. The dialog's visible heading and accessible name.
//   headingLevel — 2 | 3 | 4 | 5 | 6, default 2.
//   closeLabel — string, REQUIRED. Accessible name of the close button.
//   placement — "center" | "side", default "center". Reflected as data-placement for the consumer's CSS.
//   busy — boolean, default false. While true, Escape and the close button do nothing (a write is in flight);
//     aria-busy is set and the close button is aria-disabled, so focus stays where it is.
//   opener — HTMLElement | null. Where focus returns on close. Default: the element focused when it opened.
//   returnFocus — () => HTMLElement | null | undefined. Where focus goes when the opener is gone (the item was
//     removed): a heading, a list.
//   closeIcon — TemplateRef. Replaces the close button's bundled icon.
//   actions — TemplateRef. A footer of actions outside the body.
//   className — string. Added to the <dialog>'s class.
//
// Output: closeRequested — "escape" | "close". The caller sets open to false to close.
// Content: the body.
//
// Focus: on open, the element with autofocus, else the body's first control (a radio group's checked radio). A
// body that overflows is itself a tab stop, role="region" named by the heading, with data-scrollable.
//
// Native platform: a real <dialog> with showModal(), so the page behind is inert and Tab stays inside. Outside
// clicks do nothing (no light dismiss). A nested widget that handles Escape and calls preventDefault() keeps the
// dialog from seeing it.

import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    effect,
    ElementRef,
    inject,
    Injector,
    input,
    model,
    output,
    TemplateRef,
    untracked,
    viewChild,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { firstField, watchScrollingBody } from "./dialog-body";

let counter = 0;

@Component({
    selector: "lily-record-editor-dialog",
    standalone: true,
    imports: [NgTemplateOutlet],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
    <dialog
      #dialog
      class="record-editor-dialog {{ className() }}"
      [attr.aria-labelledby]="uid + '-heading'"
      aria-modal="true"
      [attr.aria-busy]="busy() ? 'true' : null"
      [attr.data-placement]="placement()"
      (cancel)="onCancel($event)"
      (close)="onClose()"
    >
      <div class="record-editor-dialog-header">
        @switch (headingLevel()) {
          @case (3) { <h3 class="record-editor-dialog-heading" [id]="uid + '-heading'">{{ heading() }}</h3> }
          @case (4) { <h4 class="record-editor-dialog-heading" [id]="uid + '-heading'">{{ heading() }}</h4> }
          @case (5) { <h5 class="record-editor-dialog-heading" [id]="uid + '-heading'">{{ heading() }}</h5> }
          @case (6) { <h6 class="record-editor-dialog-heading" [id]="uid + '-heading'">{{ heading() }}</h6> }
          @default { <h2 class="record-editor-dialog-heading" [id]="uid + '-heading'">{{ heading() }}</h2> }
        }
        <button
          class="record-editor-dialog-close"
          type="button"
          [attr.aria-label]="closeLabel()"
          [attr.aria-disabled]="busy() ? 'true' : null"
          (click)="request('close')"
        >
          @if (closeIcon(); as tpl) {
            <ng-container [ngTemplateOutlet]="tpl" />
          } @else {
            <svg
              class="record-editor-dialog-close-icon"
              viewBox="0 0 16 16"
              width="1.05rem"
              height="1.05rem"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          }
        </button>
      </div>
      <div class="record-editor-dialog-body">
        <ng-content />
      </div>
      @if (actions(); as tpl) {
        <div class="record-editor-dialog-actions">
          <ng-container [ngTemplateOutlet]="tpl" />
        </div>
      }
    </dialog>
  `,
})
export class RecordEditorDialog {
    readonly open = model<boolean>(false);
    readonly heading = input.required<string>();
    readonly headingLevel = input<2 | 3 | 4 | 5 | 6>(2);
    readonly closeLabel = input.required<string>();
    readonly placement = input<"center" | "side">("center");
    readonly busy = input<boolean>(false);
    readonly opener = input<HTMLElement | null | undefined>(undefined);
    readonly returnFocus = input<(() => HTMLElement | null | undefined) | undefined>(undefined);
    readonly closeIcon = input<TemplateRef<unknown> | undefined>(undefined);
    readonly actions = input<TemplateRef<unknown> | undefined>(undefined);
    readonly className = input<string>("");

    readonly closeRequested = output<"escape" | "close">();

    protected readonly uid = `record-editor-dialog-${++counter}`;
    private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>("dialog");
    private readonly injector = inject(Injector);
    private previous: HTMLElement | null = null;

    constructor() {
        effect((onCleanup) => {
            const body = this.dialog().nativeElement.querySelector<HTMLElement>(
                ".record-editor-dialog-body",
            );
            if (this.open() && body) onCleanup(watchScrollingBody(body, `${this.uid}-heading`));
        });
        effect(() => {
            const open = this.open();
            const element = this.dialog().nativeElement;
            untracked(() => {
                if (open && !element.open) {
                    // In Safari a clicked button does not take focus, so the active element can be <body>: no real
                    // opener, and the returnFocus fallback is used instead.
                    const active = document.activeElement;
                    this.previous =
                        this.opener() ??
                        (active instanceof HTMLElement && active !== document.body ? active : null);
                    element.showModal();
                    // The first field of the body, not the close button: the person opened the editor to type. An
                    // element with autofocus wins, as it does natively. After the render, so the body is there.
                    afterNextRender(() => firstField(element)?.focus(), {
                        injector: this.injector,
                    });
                } else if (!open && element.open) {
                    element.close();
                    const target = this.previous?.isConnected
                        ? this.previous
                        : this.returnFocus()?.();
                    this.previous = null;
                    target?.focus();
                }
            });
        });
    }

    protected request(reason: "escape" | "close"): void {
        if (this.busy()) return;
        this.closeRequested.emit(reason);
    }

    // Escape fires cancel; the dialog never closes itself. A nested widget that called preventDefault on its keydown
    // has already kept cancel from firing.
    protected onCancel(event: Event): void {
        event.preventDefault();
        this.request("escape");
    }

    // Some engines close a modal dialog on a second Escape even after cancel was prevented. Keep the open input the
    // source of truth: reopen until the caller says otherwise.
    protected onClose(): void {
        const element = this.dialog().nativeElement;
        if (this.open() && !element.open) element.showModal();
    }
}
