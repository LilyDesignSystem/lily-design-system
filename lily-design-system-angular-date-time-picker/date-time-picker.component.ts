import { NgTemplateOutlet } from "@angular/common";
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    DestroyRef,
    Directive,
    ElementRef,
    TemplateRef,
    afterNextRender,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from "@angular/core";
// Only the trigger button composes a headless primitive here. Angular's
// headless `Dialog` renders `<dialog [open]="open()">` — the native tag,
// not this component's documented `<div class="date-time-picker-dialog"
// role="dialog">` markup, so composing it would change the root tag
// outright. It also sets `open` as a plain boolean attribute rather than
// calling `.showModal()`, which HTML defines as producing a *non-modal*
// dialog (no backdrop, no top-layer promotion, no native focus trap,
// Escape does not auto-close) — so composing it would gain none of the
// modal guarantee this component's own hand-rolled focus trap exists to
// provide (`aria-modal="true"` alone is a promise the browser does not
// keep on its own — see the focus-trap code below), while still needing
// `Dialog` extended with `aria-modal`/`aria-describedby`/`tabindex`/a
// keydown output it doesn't have today. The calendar grid is bespoke
// civil-date business logic with no generic headless equivalent either.
import { IconButton } from "@lilydesignsystem/angular-headless";

import {
    calendarAddMonths,
    calendarAddYears,
    calendarDay,
    calendarLocale,
    calendarMonthLength,
    calendarMonthMatrix,
    calendarMonthStart,
    calendarYearMonths,
    calendarYearStart,
} from "./calendar-system";
import { isRtl, logicalKey } from "./direction";
import { afterFormReset } from "./after-form-reset";
import { pickerKeyAvailable } from "./date-time-keys";
import {
    addDays,
    addMonths,
    type DateTimeMode,
    firstDayOfWeekFor,
    formatIsoDate,
    formatIsoTime,
    gregorian,
    isoWeek,
    joinValue,
    pad,
    parseDateInput,
    parseDateTimeInput,
    parseIsoDate,
    parseIsoTime,
    parseTimeInput,
    splitValue,
    weekdayOf,
    withinRange,
} from "./civil-date";

/**
 * Default button glyph: U+1F4C5 CALENDAR, followed by U+FE0E VARIATION
 * SELECTOR-15 to request text (monochrome) presentation.
 *
 * Same construction as locale-picker's globe. The variation selector is a
 * hint, not a guarantee — several platforms ignore it and render the emoji
 * anyway — but where it is honoured the glyph inherits the page's text
 * colour and stops looking like a sticker among the siblings' ◑, "A" and
 * ➤. Written as an escape, never as a bare character: a variation
 * selector has no visual form at all, so a bare one is invisible in an
 * editor and trivially lost to a careless edit.
 */
export const CALENDAR = "📅︎";

/** One quick-pick button in the dialog. */
export type DateTimeShortcut = {
    /** Stable identifier, passed back on the `shortcut` output. */
    id: string;
    /** Visible button text. Consumer-supplied, so it localises. */
    label: string;
    /** Days from today. Mutually exclusive with `months` and `date`. */
    days?: number;
    /** Calendar months from today. */
    months?: number;
    /** An absolute ISO date, for shortcuts that are not relative. */
    date?: string;
};

/**
 * Every user-facing string the dialog needs.
 *
 * Grouped into one object rather than spread across a dozen flat inputs.
 * The sibling helpers use flat inputs because they need two or three
 * strings; this one needs ten, and ten flat inputs is a call site nobody
 * can read. One object also maps cleanly onto a translation bundle, which
 * is how these strings actually arrive.
 *
 * The four navigation labels and the two footer labels are required: they
 * name buttons that always render, and a button whose accessible name we
 * invented in English is precisely the defect this package exists to
 * avoid. The rest gate optional UI.
 */
export type DateTimePickerLabels = {
    /** Accessible name for the previous-year button. */
    previousYear: string;
    /** Accessible name for the previous-month button. */
    previousMonth: string;
    /** Accessible name for the previous-week button. */
    previousWeek: string;
    /** Accessible name for the previous-day button. */
    previousDay: string;
    /** Accessible name for the next-day button. */
    nextDay: string;
    /** Accessible name for the next-week button. */
    nextWeek: string;
    /** Accessible name for the next-month button. */
    nextMonth: string;
    /** Accessible name for the next-year button. */
    nextYear: string;
    /** Visible text of the commit button. */
    confirm: string;
    /** Visible text of the dismiss button. */
    cancel: string;
    /** Label for the hour select. Required when `mode` includes a time. */
    hour?: string;
    /** Label for the minute select. Required when `mode` includes a time. */
    minute?: string;
    /** Label for the AM/PM select, when `hour12` resolves true. */
    meridiem?: string;
    /** Column heading for week numbers. Required when `showWeekNumbers`. */
    week?: string;
    /** Accessible name of a week-number cell, e.g. "Week 12". Without it the bare number is the name. */
    weekNumber?: (week: number) => string;
    /**
     * Shown and announced in the dialog when a key or a step button reaches `min` or `max`: (which limit, that
     * date). Without it the stop is silent, though the step buttons still say they are unavailable.
     */
    rangeLimit?: (limit: "min" | "max", date: string) => string;
    /** Label of the month select. The select renders only when set; a date years away is then two choices, not many presses. */
    month?: string;
    /** Label of the year select. The select renders only when set. */
    year?: string;
    /** Visible text of the clear button. The button renders only when set. */
    clear?: string;
    /**
     * Label for the time-zone select. The select renders only when set, for
     * the same reason `clear` gates its button: a zone list is an opt-in
     * part of the form, and we will not name it in English.
     */
    timeZone?: string;
    /**
     * Message announced when typed text will not parse or is out of range.
     * When set, a `role="status"` live region renders after the field and
     * is wired to it via `aria-errormessage` — without it, `aria-invalid`
     * flips silently and a screen-reader user who has already left the
     * field never hears that their date was refused.
     */
    invalid?: string;
    /**
     * Keyboard help for the dialog, e.g. "Use the arrow keys to choose a
     * date". When set, it renders inside the dialog and becomes the
     * dialog's `aria-describedby`, so a screen reader speaks it once on
     * open — the APG date-picker dialog ships exactly this affordance.
     */
    instructions?: string;
};

/** Context passed to a projected icon `<ng-template>` (the button glyph). */
export type ChildArgs = {
    /** The committed value, in ISO form. */
    value: string;
    /** Is the dialog open? */
    open: boolean;
    /** The value as the user sees it in the field. */
    display: string;
};

/** Payload of the `shortcut` output. */
export type ShortcutEvent = {
    /** The chosen shortcut's `id`. */
    id: string;
    /** The ISO date the shortcut resolved to. */
    isoDate: string;
};

/** Does this locale write times on a 12-hour clock? */
function localeUsesHour12(loc?: string): boolean {
    try {
        const parts = new Intl.DateTimeFormat(loc, {
            hour: "numeric",
            timeZone: "UTC",
        }).formatToParts(new Date(Date.UTC(2021, 0, 1, 13)));
        return parts.some((p) => p.type === "dayPeriod");
    } catch {
        return false;
    }
}

/** How far the year select goes either side of the year shown, where `min` or `max` does not say. */
const YEARS_EACH_WAY = 100;

/** The host's current calendar day, read via the *local* getters. */
function todayIso(): string {
    const now = new Date();
    return formatIsoDate({
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        day: now.getDate(),
    });
}

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextDateTimePickerId(): string {
    uid += 1;
    return `date-time-picker-${uid}`;
}

/**
 * Optional marker for the projected icon template. Gives consumers typed
 * `let-` variables:
 *
 * ```html
 * <lily-date-time-picker label="Choose a date" [labels]="labels">
 *   <ng-template lilyDateTimePickerIcon let-args>{{ args.open ? "×" : "📅" }}</ng-template>
 * </lily-date-time-picker>
 * ```
 *
 * The component queries any projected `<ng-template>`, so the marker is
 * for type-checking and readability, not for matching.
 */
@Directive({
    selector: "ng-template[lilyDateTimePickerIcon]",
    standalone: true,
})
export class DateTimePickerIcon {
    static ngTemplateContextGuard(
        _dir: DateTimePickerIcon,
        _ctx: unknown,
    ): _ctx is ChildArgs & { $implicit: ChildArgs } {
        return true;
    }
}

/**
 * DateTimePicker — a headless date / time / datetime control.
 *
 * A typeable text field plus an icon button that opens a WAI-ARIA APG
 * **Date Picker Dialog**: a month grid with a full keyboard contract.
 * Locale-correct by construction — month names, weekday names, first day
 * of week, numeric field order, 12- vs 24-hour clock and day-period names
 * all come from `Intl`. See `spec/index.md` for the full contract.
 *
 * Unlike the three preference helpers this is a **form control**, not a
 * page-header preference control, and it persists nothing.
 */
@Component({
    selector: "lily-date-time-picker",
    standalone: true,
    imports: [NgTemplateOutlet, IconButton],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        "(document:click)": "onDocumentClick($event)",
    },
    template: `
    <div
      #rootEl
      class="date-time-picker {{ className() }}"
      [attr.data-mode]="mode()"
      [attr.data-time-zone]="timeZone() || null"
    >
      <input
        type="hidden"
        [name]="name()"
        [value]="submitted() ?? value()"
        [disabled]="disabled() || submitted() === null"
      />
      @if (labels().timeZone) {
        <input
          type="hidden"
          [name]="name() + '-time-zone'"
          [value]="timeZone()"
          [disabled]="disabled() || submitted() === null"
        />
      }

      <div class="date-time-picker-field">
        <input
          class="date-time-picker-input"
          [id]="fieldId()"
          type="text"
          autocomplete="off"
          [value]="display()"
          [attr.placeholder]="placeholder() || null"
          [disabled]="disabled()"
          [readOnly]="readOnly()"
          [required]="required()"
          [attr.aria-describedby]="fieldDescribedBy()"
          [attr.aria-invalid]="invalid() ? 'true' : null"
          [attr.aria-errormessage]="
            invalid() && labels().invalid ? statusId : null
          "
          (input)="onInput($event)"
          (blur)="resolveTyped()"
          (keydown)="onFieldKeydown($event)"
        />

        <lily-icon-button
          #buttonEl
          [label]="label()"
          baseClass="date-time-picker-button"
          ariaHaspopup="dialog"
          [ariaExpanded]="open()"
          [ariaControls]="dialogId"
          [disabled]="disabled() || readOnly()"
          (click)="open() ? closeDialog() : openDialog(); hoverButton.set(false)"
          (mouseenter)="onTooltipButtonEnter()"
          (mouseleave)="hoverButton.set(false)"
          (focusin)="onTooltipButtonFocusIn()"
          (focusout)="onTooltipButtonFocusOut()"
          (keydown)="onTooltipKeydown($event)"
        >
          @if (iconTemplate(); as tpl) {
            <ng-container
              [ngTemplateOutlet]="tpl"
              [ngTemplateOutletContext]="childContext()"
            />
          } @else {
            <span class="date-time-picker-icon" aria-hidden="true">{{
              glyph
            }}</span>
          }
        </lily-icon-button>

        <!-- Purely visual: the same text is already the button's aria-label,
             so it is not wired with aria-describedby (that would announce
             the name twice). -->
        <div
          class="date-time-picker-tooltip"
          role="tooltip"
          [id]="tooltipId"
          [attr.hidden]="tooltipVisible() ? null : ''"
          (mouseenter)="hoverTooltip.set(true)"
          (mouseleave)="hoverTooltip.set(false)"
        >{{ label() }}</div>
      </div>

      @if (labels().invalid) {
        <!-- Present in the DOM before it has content: a live region that
             appears at the same moment as its message is routinely not
             announced at all. Empty while the field is valid. -->
        <span class="date-time-picker-status" [id]="statusId" role="status">{{
          invalid() ? labels().invalid : ""
        }}</span>
      }

      <div
        #dialogEl
        class="date-time-picker-dialog"
        [id]="dialogId"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="label()"
        [attr.aria-describedby]="labels().instructions ? instructionsId : null"
        tabindex="-1"
        [attr.hidden]="open() ? null : ''"
        (keydown)="onDialogKeydown($event)"
      >
        @if (labels().instructions) {
          <!-- Spoken once when the dialog takes focus, via the dialog's
               aria-describedby. Visible by default; a consumer who wants
               it screen-reader-only hides it with their own CSS. -->
          <p class="date-time-picker-instructions" [id]="instructionsId">
            {{ labels().instructions }}
          </p>
        }
        @if (usesDate()) {
          <div class="date-time-picker-header">
            <button
              type="button"
              class="date-time-picker-previous-year"
              [attr.aria-label]="labels().previousYear"
              [attr.aria-disabled]="atMinMonth() ? 'true' : null"
              (click)="shiftYear(-1)"
            >
              <span aria-hidden="true">&#171;</span>
            </button>
            <button
              type="button"
              class="date-time-picker-previous-month"
              [attr.aria-label]="labels().previousMonth"
              [attr.aria-disabled]="atMinMonth() ? 'true' : null"
              (click)="shiftMonth(-1)"
            >
              <span aria-hidden="true">&#8249;</span>
            </button>
            <button
              type="button"
              class="date-time-picker-previous-week"
              [attr.aria-label]="labels().previousWeek"
              [attr.aria-disabled]="atMinDay() ? 'true' : null"
              (click)="shiftDays(-7)"
            >
              <span aria-hidden="true">&#8249;&#8249;</span>
            </button>
            <button
              type="button"
              class="date-time-picker-previous-day"
              [attr.aria-label]="labels().previousDay"
              [attr.aria-disabled]="atMinDay() ? 'true' : null"
              (click)="shiftDays(-1)"
            >
              <span aria-hidden="true">&#8249;</span>
            </button>

            <!-- Polite, not assertive: paging months is the visible result
                 of the user's own keypress, so it should reach a screen
                 reader without interrupting anything. -->
            <span
              class="date-time-picker-period"
              [id]="periodId"
              aria-live="polite"
              >{{ periodText() }}</span
            >

            <button
              type="button"
              class="date-time-picker-next-day"
              [attr.aria-label]="labels().nextDay"
              [attr.aria-disabled]="atMaxDay() ? 'true' : null"
              (click)="shiftDays(1)"
            >
              <span aria-hidden="true">&#8250;</span>
            </button>
            <button
              type="button"
              class="date-time-picker-next-week"
              [attr.aria-label]="labels().nextWeek"
              [attr.aria-disabled]="atMaxDay() ? 'true' : null"
              (click)="shiftDays(7)"
            >
              <span aria-hidden="true">&#8250;&#8250;</span>
            </button>
            <button
              type="button"
              class="date-time-picker-next-month"
              [attr.aria-label]="labels().nextMonth"
              [attr.aria-disabled]="atMaxMonth() ? 'true' : null"
              (click)="shiftMonth(1)"
            >
              <span aria-hidden="true">&#8250;</span>
            </button>
            <button
              type="button"
              class="date-time-picker-next-year"
              [attr.aria-label]="labels().nextYear"
              [attr.aria-disabled]="atMaxMonth() ? 'true' : null"
              (click)="shiftYear(1)"
            >
              <span aria-hidden="true">&#187;</span>
            </button>
          </div>

          @if (labels().timeZone) {
            <!-- Before the grid, so the zone is chosen before the instant.
                 The empty first option is the "no zone" state: the picker
                 never guesses one from the runtime. -->
            <div class="date-time-picker-time-zone">
              <label
                class="date-time-picker-time-zone-label"
                [for]="timeZoneId"
                >{{ labels().timeZone }}</label
              >
              <!-- A parent [value] binding on <select> races the @for
                   block's own per-option bindings: Angular's update pass
                   can apply the select's value before the dynamically
                   created <option> elements have their own [value]
                   applied, so the browser matches nothing. Binding
                   [selected] on each <option> instead selects correctly
                   regardless of that ordering, because it is evaluated as
                   part of the same per-item update as the option's own
                   value/text. -->
              <select
                class="date-time-picker-time-zone-select"
                [id]="timeZoneId"
                (change)="onTimeZoneSelect($event)"
              >
                <option value="" [selected]="timeZone() === ''"></option>
                @for (zone of zoneOptions(); track zone) {
                  <option [value]="zone" [selected]="zone === timeZone()">
                    {{ zoneLabel(zone) }}
                  </option>
                }
              </select>
            </div>
          }

          @if (labels().month || labels().year) {
            <div class="date-time-picker-month-year">
              @if (labels().month) {
                <label class="date-time-picker-month-year-label" [for]="monthId">
                  {{ labels().month }}
                </label>
                <!-- [selected] on each option, as in the time-zone select. -->
                <select
                  class="date-time-picker-month-select"
                  [id]="monthId"
                  (change)="onMonthSelect($event)"
                >
                  @for (option of monthOptions(); track option.value) {
                    <option
                      [value]="option.value"
                      [selected]="option.value === viewStart()"
                      [disabled]="option.disabled"
                    >
                      {{ option.label }}
                    </option>
                  }
                </select>
              }
              @if (labels().year) {
                <label class="date-time-picker-month-year-label" [for]="yearId">
                  {{ labels().year }}
                </label>
                <!-- [selected] on each option, as in the time-zone select. -->
                <select
                  class="date-time-picker-year-select"
                  [id]="yearId"
                  (change)="onYearSelect($event)"
                >
                  @for (option of yearOptions(); track option.value) {
                    <option
                      [value]="option.value"
                      [selected]="option.value === yearStart()"
                    >
                      {{ option.label }}
                    </option>
                  }
                </select>
              }
            </div>
          }

          <!-- The grid owns its own keyboard contract, which is why the
               handler sits on the table rather than on each of 42 cells. -->
          <table
            #gridEl
            class="date-time-picker-calendar"
            role="grid"
            [attr.aria-labelledby]="periodId"
            (keydown)="onGridKeydown($event)"
          >
            <thead>
              <tr>
                @if (showWeekNumbers()) {
                  <th
                    class="date-time-picker-week-heading"
                    scope="col"
                    [attr.abbr]="labels().week"
                  >
                    {{ labels().week }}
                  </th>
                }
                @for (weekday of weekdays(); track $index) {
                  <!-- abbr carries the full weekday name, so a screen
                       reader announcing the column says "Monday" where the
                       eye reads "Mo". -->
                  <th
                    class="date-time-picker-weekday"
                    scope="col"
                    [attr.abbr]="weekday.long"
                  >
                    {{ weekday.short }}
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (week of weeks(); track week[0]) {
                <tr>
                  @if (showWeekNumbers()) {
                    <th
                      class="date-time-picker-week"
                      scope="row"
                      [attr.aria-label]="labels().weekNumber?.(weekNumberOf(week))"
                    >
                      {{ weekNumberOf(week) }}
                    </th>
                  }
                  @for (isoDate of week; track isoDate) {
                    @let cell = parseCell(isoDate);
                    @let isToday = isoDate === shownToday();
                    @let isSelected = isoDate === pendingDate();
                    @let isDisabled = dayDisabled(isoDate);
                    <td role="gridcell" [attr.aria-selected]="isSelected">
                      <!-- aria-disabled, not the disabled attribute: a
                           vetoed day must stay focusable so the roving
                           cursor can land on it and a screen reader can
                           announce it as unavailable. A disabled button
                           refuses focus, and arrowing across a blocked
                           week goes silent while the visible focus stays
                           behind. Activation is refused in selectDay
                           instead. -->
                      <button
                        type="button"
                        class="date-time-picker-day"
                        [attr.data-date]="isoDate"
                        [attr.data-outside]="cell.outside ? '' : null"
                        [attr.data-today]="isToday ? '' : null"
                        [attr.data-selected]="isSelected ? '' : null"
                        [attr.data-disabled]="isDisabled ? '' : null"
                        [attr.tabindex]="isoDate === cursor() ? 0 : -1"
                        [attr.aria-label]="dayLabel(isoDate)"
                        [attr.aria-current]="isToday ? 'date' : null"
                        [attr.aria-disabled]="isDisabled ? 'true' : null"
                        (click)="selectDay(isoDate)"
                      >
                        {{ cell.day }}
                      </button>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>

          @if (labels().rangeLimit) {
            <!-- In the DOM before it has text, so the first limit is announced; inside the dialog, because a screen
                 reader does not hear what is outside a modal one. -->
            <p class="date-time-picker-limit" role="status">{{ limitMessage() }}</p>
          }
        }

        @if (usesTime()) {
          <div class="date-time-picker-time">
            <label class="date-time-picker-time-label" [for]="hourId">
              {{ labels().hour }}
            </label>
            <select
              class="date-time-picker-hour"
              [id]="hourId"
              [value]="pendingHour()"
              (change)="setHour(+$any($event.target).value)"
            >
              @for (option of hourOptions(); track option.value) {
                <option [value]="option.value">{{ option.label }}</option>
              }
            </select>

            <label class="date-time-picker-time-label" [for]="minuteId">
              {{ labels().minute }}
            </label>
            <select
              class="date-time-picker-minute"
              [id]="minuteId"
              [value]="pendingMinute()"
              (change)="setMinute(+$any($event.target).value)"
            >
              @for (minute of minuteOptions(); track minute) {
                <option [value]="minute">{{ pad2(minute) }}</option>
              }
            </select>

            @if (clock12()) {
              <label class="date-time-picker-time-label" [for]="meridiemId">
                {{ labels().meridiem }}
              </label>
              <select
                class="date-time-picker-meridiem"
                [id]="meridiemId"
                [value]="pendingHour() >= 12 ? 'pm' : 'am'"
                (change)="setMeridiem($any($event.target).value === 'pm')"
              >
                <!-- Stable values, localised labels: the visible text is
                     the locale's own day-period name. -->
                <option value="am">{{ dayPeriodName(false) }}</option>
                <option value="pm">{{ dayPeriodName(true) }}</option>
              </select>
            }
          </div>
        }

        @if (shortcuts().length > 0) {
          <div class="date-time-picker-shortcuts">
            @for (shortcut of shortcuts(); track shortcut.id) {
              <button
                type="button"
                class="date-time-picker-shortcut"
                [attr.data-shortcut-id]="shortcut.id"
                (click)="applyShortcut(shortcut)"
              >
                {{ shortcut.label }}
              </button>
            }
          </div>
        }

        <div class="date-time-picker-footer">
          @if (labels().clear) {
            <button
              type="button"
              class="date-time-picker-clear"
              (click)="clear()"
            >
              {{ labels().clear }}
            </button>
          }
          <button
            type="button"
            class="date-time-picker-cancel"
            (click)="closeDialog()"
          >
            {{ labels().cancel }}
          </button>
          <button
            type="button"
            class="date-time-picker-confirm"
            [attr.aria-disabled]="
              open() && !confirmable(pendingDate(), pendingTime()) ? 'true' : null
            "
            (click)="commit()"
          >
            {{ labels().confirm }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class DateTimePicker {
    /** Accessible name for the trigger button and the dialog. */
    readonly label = input.required<string>();
    /** Every other user-facing string. See `spec/index.md` §4.2. */
    readonly labels = input.required<DateTimePickerLabels>();
    /** What to collect: a date, a time, or both. */
    readonly mode = input<DateTimeMode>("date");
    /** ISO value: `YYYY-MM-DD`, `HH:MM`, or `YYYY-MM-DDTHH:MM`. Two-way bindable. */
    readonly value = model<string>("");
    /** BCP 47 tag driving month names, weekday names and first weekday. */
    readonly locale = input<string>("");
    /** CLDR calendar for the day grid, such as `persian`. The value stays ISO. */
    readonly calendar = input<string>("gregory");
    /** Earliest selectable date, ISO. */
    readonly min = input<string>("");
    /** Latest selectable date, ISO. */
    readonly max = input<string>("");
    /** Veto individual dates — true means "cannot be picked". */
    readonly isDateDisabled = input<((isoDate: string) => boolean) | undefined>(undefined);
    /**
     * Today's ISO date: the day marked as today, the month an empty picker opens on and the base of the shortcuts.
     * Defaults to the device's date; pass the service's own when the two can differ (a clinic in another time zone).
     */
    readonly today = input<string>("");
    /** 0 or 7 = Sunday, 1 = Monday … 6 = Saturday, so ISO 8601 numbers work too. Defaults to the locale's convention. */
    readonly firstDayOfWeek = input<number | undefined>(undefined);
    /** Granularity of the minute select. */
    readonly minuteStep = input<number>(1);
    /** 12-hour clock. Defaults to the locale's convention. */
    readonly hour12 = input<boolean | undefined>(undefined);
    /** Render an ISO-8601 week-number column. */
    readonly showWeekNumbers = input<boolean>(false);
    /** Quick-pick buttons. */
    readonly shortcuts = input<DateTimeShortcut[]>([]);
    /** Commit and close as soon as a day is chosen. Defaults to date-only. */
    readonly confirmOnSelect = input<boolean | undefined>(undefined);
    /** `name` of the hidden input that carries the value in a form post. */
    readonly name = input<string>("date-time");
    /**
     * Selected IANA time zone (e.g. `Europe/London`), or `""` for none.
     * Two-way bindable via `[(timeZone)]`, matching `value`. Rides its own
     * hidden input `{name}-time-zone` and is reflected as `data-time-zone`
     * on the root. It is metadata about WHERE the civil value applies, not
     * part of the value — converting to an instant stays the consumer's
     * job. Never guessed from the runtime: the picker no more picks a zone
     * than `locale-picker` picks a locale.
     */
    readonly timeZone = model<string>("");
    /**
     * Zones offered by the select. Defaults to every zone the runtime
     * knows via `Intl.supportedValuesOf("timeZone")` — never a bundled
     * table, the rule month and weekday names already follow.
     */
    readonly timeZones = input<string[] | undefined>(undefined);
    /** Display text per zone id; a zone without an entry shows its id. */
    readonly timeZoneLabels = input<Record<string, string>>({});
    /** `id` of the text field, so a consumer `<label for>` can name it. */
    readonly inputId = input<string>("");
    /** Forwarded to the text field as `aria-describedby`. */
    readonly describedBy = input<string>("");
    /** Placeholder for the text field. */
    readonly placeholder = input<string>("");
    /** Disable the whole control. */
    readonly disabled = input<boolean>(false);
    /**
     * Show the value but refuse edits.
     *
     * Named `readOnly` (not `readonly`) so the Angular input has an
     * unambiguous identifier distinct from the TypeScript `readonly`
     * modifier — the one Angular-forced rename beyond `class` → `className`.
     */
    readonly readOnly = input<boolean>(false);
    /** Mark the field required. */
    readonly required = input<boolean>(false);
    /** Override how a committed value is rendered into the text field. */
    readonly formatValue = input<((value: string) => string) | undefined>(undefined);
    /** Override how typed text is turned back into an ISO value. */
    readonly parseInput = input<((text: string) => string | null) | undefined>(undefined);
    /** Extra CSS class on the root `<div>`. */
    readonly className = input<string>("");

    /** Fires after a new value is committed. */
    readonly change = output<string>();
    /** Fires when a shortcut is used, before the value settles. */
    readonly shortcut = output<ShortcutEvent>();
    /** Fires when typed text cannot be parsed. */
    readonly invalidInput = output<string>();

    /** Projected icon template; replaces the default glyph when supplied. */
    protected readonly iconTemplate = contentChild(TemplateRef);

    private readonly rootRef = viewChild.required<ElementRef<HTMLDivElement>>("rootEl");
    // Angular resolves a template-ref-variable on a component tag to the
    // component INSTANCE by default (not its ElementRef) — exactly what's
    // needed to call the headless component's own public `focus()`
    // method / `element` getter.
    private readonly buttonRef = viewChild.required<IconButton>("buttonEl");
    private readonly dialogRef = viewChild.required<ElementRef<HTMLDivElement>>("dialogEl");
    /** Optional: the grid renders only when `mode` includes a date. */
    private readonly gridRef = viewChild<ElementRef<HTMLTableElement>>("gridEl");

    protected readonly glyph = CALENDAR;

    /**
     * For rendering the view synchronously before a focus move.
     *
     * Svelte updates the DOM synchronously when state changes, so the
     * canonical helper can focus a freshly-paged month from a microtask.
     * Angular renders later — after the microtask queue drains, whether the
     * app is zone-based or zoneless — so a queued focus into a month that
     * has not rendered yet finds nothing (or, worse, finds and focuses a
     * cell that the next render destroys, dropping focus to `<body>`).
     * `cdr.detectChanges()` inside the event handler is the Angular
     * equivalent of Svelte's synchronous flush.
     */
    private readonly cdr = inject(ChangeDetectorRef);

    private readonly baseId = nextDateTimePickerId();
    protected readonly dialogId = `${this.baseId}-dialog`;
    protected readonly periodId = `${this.baseId}-period`;
    protected readonly monthId = `${this.baseId}-month`;
    protected readonly yearId = `${this.baseId}-year`;
    protected readonly hourId = `${this.baseId}-hour`;
    protected readonly minuteId = `${this.baseId}-minute`;
    protected readonly meridiemId = `${this.baseId}-meridiem`;
    protected readonly statusId = `${this.baseId}-status`;
    protected readonly instructionsId = `${this.baseId}-instructions`;
    protected readonly timeZoneId = `${this.baseId}-time-zone`;

    protected readonly open = signal(false);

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
        if (event.key === "Escape" && pickerKeyAvailable(event) && this.tooltipVisible())
            this.dismissed.set(true);
    }

    // WCAG 1.4.13 "dismissable": while the tooltip is visible, Escape works
    // wherever focus is (hover-only tooltips have focus elsewhere). The
    // listener exists only while visible; the effect cleanup removes it on
    // hide and on destroy. No preventDefault/stopPropagation, focus untouched.
    private readonly tooltipEscapeListener = effect((onCleanup) => {
        if (!this.tooltipVisible() || typeof document === "undefined") return;
        const onKey = (event: KeyboardEvent): void => {
            if (event.key === "Escape" && pickerKeyAvailable(event)) this.dismissed.set(true);
        };
        document.addEventListener("keydown", onKey);
        onCleanup(() => document.removeEventListener("keydown", onKey));
    });

    /**
     * The element that opened the dialog, so close can return focus to it.
     *
     * The APG rule is "focus returns to the element that invoked the
     * dialog" — which is the trigger button on a click, but the *text
     * field* when the user pressed Alt+ArrowDown. Always refocusing the
     * button strands a keyboard user one Tab stop past where they were.
     */
    private openerEl: HTMLElement | null = null;

    /**
     * Text the user has typed but not yet resolved.
     *
     * `null` means "no pending edit, show the formatted value". An empty
     * string is a real state (the user cleared the field) and must not
     * collapse into `null`.
     */
    private readonly edit = signal<{ text: string; checked: boolean } | null>(null);
    protected readonly typed = computed(() => this.edit()?.text ?? null);
    /**
     * What the form submits: the committed value, or the text being typed as it reads now. `null` when that text is refused:
     * nothing is submitted then, so a form that skips native validation cannot send the last committed date behind it
     * (tasks.md P98-T2).
     */
    protected readonly submitted = computed(() => {
        const edit = this.edit();
        return edit === null ? this.value() : this.readTyped(edit.text);
    });
    protected readonly invalid = computed(
        () => this.edit()?.checked === true && this.submitted() === null,
    );

    // A rejected typed edit fails native constraint validation, so the form will not submit the last committed date
    // behind it (tasks.md P72-T1). The message is labels.invalid, else the rejected text; Escape, a correction and a form
    // reset clear it.
    private readonly invalidValidity = effect(() => {
        const message =
            this.submitted() === null ? this.labels().invalid || this.typed() || "" : "";
        this.rootRef()
            .nativeElement.querySelector<HTMLInputElement>(".date-time-picker-input")
            ?.setCustomValidity(message);
    });

    /**
     * The pending selection, live only while the dialog is open.
     *
     * Kept separate from `value` so Cancel and Escape can genuinely revert.
     * A picker that writes through on every arrow key has no cancel — only
     * an undo the user has to perform by hand, from memory.
     */
    protected readonly pendingDate = signal("");
    protected readonly pendingTime = signal("");

    /** The month on screen. */
    /** The month shown, named by the ISO date of its first day in `calendar`. */
    protected readonly viewStart = signal("1970-01-01");

    /** The day the grid's roving tabindex sits on. */
    protected readonly cursor = signal("");

    /**
     * Today, sampled once at open and refreshed on the initial effect below.
     * Not re-read per cell: the grid asks "is this today?" 42 times a
     * render, and a clock read per cell buys nothing over a clock read per
     * open.
     */
    private readonly deviceToday = signal("");
    protected readonly shownToday = computed(() => this.today() || this.deviceToday());

    /** The limit last reached, in the consumer's words; emptied by the next move that stays inside. */
    protected readonly limitMessage = signal("");

    protected readonly fieldId = computed(() => this.inputId() || `${this.baseId}-input`);
    protected readonly committed = computed(() => splitValue(this.value(), this.mode()));
    protected readonly weekStart = computed(
        () => (this.firstDayOfWeek() ?? firstDayOfWeekFor(this.locale() || undefined)) % 7,
    );
    protected readonly commitOnDay = computed(
        () => this.confirmOnSelect() ?? this.mode() === "date",
    );
    protected readonly usesDate = computed(() => this.mode() !== "time");
    protected readonly usesTime = computed(() => this.mode() !== "date");
    protected readonly clock12 = computed(
        () => this.hour12() ?? localeUsesHour12(this.locale() || undefined),
    );

    /**
     * `aria-describedby` for the field: the consumer's hint, plus — while
     * invalid, with `labels().invalid` supplied — the status region, for
     * the assistive technologies that read `aria-describedby` but not the
     * newer `aria-errormessage`.
     */
    protected readonly fieldDescribedBy = computed(
        () =>
            [
                this.describedBy() || undefined,
                this.invalid() && this.labels().invalid ? this.statusId : undefined,
            ]
                .filter(Boolean)
                .join(" ") || null,
    );

    /** The text shown in the field. A pending edit wins until resolved. */
    protected readonly display = computed(() => {
        const t = this.typed();
        if (t !== null) return t;
        const formatter = this.formatValue() ?? ((v: string) => this.defaultFormat(v));
        return formatter(this.value());
    });

    /** The "March 2026" heading. */
    /**
     * `Intl.supportedValuesOf` is guarded rather than called bare: an empty
     * select beats a throw at mount on an older embedded runtime that
     * lacks the method entirely.
     */
    protected readonly zoneOptions = computed<string[]>(() => {
        if (this.timeZones() !== undefined) return this.timeZones() as string[];
        return typeof Intl.supportedValuesOf === "function"
            ? Intl.supportedValuesOf("timeZone")
            : [];
    });

    protected readonly periodText = computed(() => {
        const viewStart = this.viewStart();
        try {
            return new Intl.DateTimeFormat(
                calendarLocale(this.locale() || undefined, this.calendar()),
                {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                },
            ).format(new Date(`${viewStart}T00:00:00Z`));
        } catch {
            return viewStart.slice(0, 7);
        }
    });

    /** Column headings, in this locale, starting on `weekStart`. */
    protected readonly weekdays = computed(() => {
        const weekStart = this.weekStart();
        const locale = this.locale() || undefined;
        const out: { short: string; long: string }[] = [];
        for (let i = 0; i < 7; i++) {
            // 2021-08-01 was a Sunday, so this walks the week from whichever
            // day the locale starts on.
            const d = new Date(Date.UTC(2021, 7, 1 + ((weekStart + i) % 7)));
            try {
                out.push({
                    short: new Intl.DateTimeFormat(gregorian(locale), {
                        weekday: "short",
                        timeZone: "UTC",
                    }).format(d),
                    long: new Intl.DateTimeFormat(gregorian(locale), {
                        weekday: "long",
                        timeZone: "UTC",
                    }).format(d),
                });
            } catch {
                out.push({ short: "", long: "" });
            }
        }
        return out;
    });

    protected readonly weeks = computed(() =>
        calendarMonthMatrix(this.viewStart(), this.weekStart(), this.calendar()),
    );

    protected readonly pendingHour = computed(() => parseIsoTime(this.pendingTime())?.hour ?? 0);
    protected readonly pendingMinute = computed(
        () => parseIsoTime(this.pendingTime())?.minute ?? 0,
    );

    /**
     * The hours offered.
     *
     * On a 12-hour clock this lists only the half of the day the meridiem
     * select is currently on, so the two controls together name exactly one
     * hour. Listing 1-12 once and letting the meridiem reinterpret it is
     * the same thing, but it makes "12 AM" ambiguous at precisely the point
     * where users already get it wrong.
     */
    protected readonly hourOptions = computed(() => {
        const clock12 = this.clock12();
        const pendingHour = this.pendingHour();
        const out: { value: number; label: string }[] = [];
        for (let h = 0; h < 24; h++) {
            if (clock12 && h < 12 !== pendingHour < 12) continue;
            out.push({
                value: h,
                label: clock12 ? String(((h + 11) % 12) + 1) : pad(h),
            });
        }
        return out;
    });

    protected readonly minuteOptions = computed(() => {
        const step = Math.max(1, this.minuteStep());
        const out: number[] = [];
        for (let m = 0; m < 60; m += step) out.push(m);
        return out;
    });

    protected readonly childContext = computed(() => {
        const args: ChildArgs = {
            value: this.value(),
            open: this.open(),
            display: this.display(),
        };
        return { $implicit: args, ...args };
    });

    private initialised = false;

    constructor() {
        // Seeds the view month and the grid cursor from the committed value
        // (or today) exactly once. Deferred to `effect()`, rather than read
        // synchronously in the constructor, because signal inputs are not
        // bound yet when the constructor runs — an Angular-forced difference
        // from the Svelte original, which reads `value` synchronously at
        // `$props()` time. `effect()` is this catalog's established seam for
        // side effects driven by input signals; see catalog `AGENTS.md`.
        effect(() => {
            const committed = this.committed();
            if (this.initialised) return;
            this.initialised = true;
            this.deviceToday.set(todayIso());
            const today = this.shownToday();
            const anchor = parseIsoDate(committed.date) ?? parseIsoDate(today);
            if (anchor) {
                this.viewStart.set(calendarMonthStart(formatIsoDate(anchor), this.calendar()));
                this.cursor.set(formatIsoDate(anchor));
            }
        });

        // Form reset. The visible field takes a one-way `[value]`, so a reset
        // blanked it while `value` — and the hidden input the form submits — kept
        // the date: the field showed nothing and the form still sent the old
        // value. Restore the initial value instead, one tick later (after the
        // browser has reset the DOM) and not when the reset was cancelled. Read
        // after the first render, once the inputs are bound. Like a native reset
        // it emits no `change`; the `value` model is updated.
        const destroyRef = inject(DestroyRef);
        afterNextRender(() => {
            const root = this.rootRef().nativeElement;
            const form = root.closest("form");
            if (!form) return;
            const initialValue = this.value();
            const initialZone = this.timeZone();
            const detach = afterFormReset(
                form,
                () => {
                    this.closeDialog(false);
                    this.edit.set(null);
                    this.value.set(initialValue);
                    this.timeZone.set(initialZone);
                    const field = root.querySelector<HTMLInputElement>(".date-time-picker-input");
                    const formatter = this.formatValue() ?? ((v: string) => this.defaultFormat(v));
                    if (field) field.value = formatter(initialValue ?? "");
                    this.cdr.markForCheck();
                },
                root.querySelector(".date-time-picker-input") ?? undefined,
            );
            destroyRef.onDestroy(detach);
        });
    }

    // ---------------------------------------------------------------
    // Template helpers
    // ---------------------------------------------------------------

    protected pad2(n: number): string {
        return pad(n);
    }

    /** The ISO week of a row. Its Thursday decides: a row that starts on Sunday starts in the week before. */
    protected weekNumberOf(week: string[]): number {
        return isoWeek(week.find((d) => weekdayOf(d) === 4) ?? week[0]);
    }

    /** Per-cell derived values for the grid template's `@let`. */
    protected parseCell(isoDate: string): { day: string; outside: boolean } {
        const parsed = parseIsoDate(isoDate);
        return {
            day: parsed ? String(calendarDay(isoDate, this.calendar())) : "",
            outside:
                isoDate < this.viewStart() ||
                isoDate >= calendarAddMonths(this.viewStart(), 1, this.calendar()),
        };
    }

    /** Accessible name for one day cell, e.g. "Sunday 1 March 2026". */
    protected dayLabel(isoDate: string): string {
        const parsed = parseIsoDate(isoDate);
        if (!parsed) return isoDate;
        try {
            return new Intl.DateTimeFormat(
                calendarLocale(this.locale() || undefined, this.calendar()),
                {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                },
            ).format(
                new Date(new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day)),
            );
        } catch {
            return isoDate;
        }
    }

    /** The locale's own AM / PM strings, so neither is hardcoded. */
    protected dayPeriodName(pm: boolean): string {
        try {
            const parts = new Intl.DateTimeFormat(gregorian(this.locale() || undefined), {
                hour: "numeric",
                hour12: true,
                timeZone: "UTC",
            }).formatToParts(new Date(Date.UTC(2021, 0, 1, pm ? 13 : 1)));
            const found = parts.find((p) => p.type === "dayPeriod")?.value;
            if (found) return found;
        } catch {
            // Fall through.
        }
        return pm ? "PM" : "AM";
    }

    private formatTimeForDisplay(isoTime: string): string {
        const parsed = parseIsoTime(isoTime);
        if (!parsed) return isoTime;
        try {
            return new Intl.DateTimeFormat(gregorian(this.locale() || undefined), {
                hour: "2-digit",
                minute: "2-digit",
                hour12: this.clock12(),
                timeZone: "UTC",
            }).format(new Date(Date.UTC(2021, 0, 1, parsed.hour, parsed.minute)));
        } catch {
            return isoTime;
        }
    }

    /** Render an ISO value the way this locale writes it. */
    private defaultFormat(isoValue: string): string {
        if (!isoValue) return "";
        const { date, time } = splitValue(isoValue, this.mode());
        const chunks: string[] = [];
        const parsed = date ? parseIsoDate(date) : null;
        if (parsed) {
            try {
                chunks.push(
                    new Intl.DateTimeFormat(gregorian(this.locale() || undefined), {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        timeZone: "UTC",
                    }).format(
                        new Date(
                            new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day),
                        ),
                    ),
                );
            } catch {
                chunks.push(date);
            }
        }
        if (time) chunks.push(this.formatTimeForDisplay(time));
        return chunks.join(" ");
    }

    // ---------------------------------------------------------------
    // Selectability
    // ---------------------------------------------------------------

    protected dayDisabled(isoDate: string): boolean {
        if (!withinRange(isoDate, this.min() || undefined, this.max() || undefined)) {
            return true;
        }
        return this.isDateDisabled()?.(isoDate) === true;
    }

    /** `isoDate`, or the limit it is past. */
    private clampDay(isoDate: string): string {
        const min = this.min();
        const max = this.max();
        const limit = min && isoDate < min ? min : max && isoDate > max ? max : isoDate;
        return parseIsoDate(limit) ? limit : isoDate;
    }

    /**
     * The selectable day nearest to `isoDate`, or `""` when there is none within a year of it. No day is offered then:
     * Confirm must never commit one the calendar refuses (tasks.md P98-T3).
     */
    private nearestSelectable(isoDate: string): string {
        const from = this.clampDay(isoDate);
        // Bounded: an unbounded search would hang on a predicate that disables everything.
        for (let delta = 0; delta <= 366; delta++) {
            const after = addDays(from, delta);
            if (!this.dayDisabled(after)) return after;
            const before = addDays(from, -delta);
            if (!this.dayDisabled(before)) return before;
        }
        return "";
    }

    // ---------------------------------------------------------------
    // Open / close / commit
    // ---------------------------------------------------------------

    private readonly lockDialog = effect(() => {
        if (!this.disabled() && !this.readOnly()) return;
        this.edit.set(null);
        if (!this.open()) return;
        const inside = this.dialogRef().nativeElement.contains(document.activeElement);
        this.closeDialog(false);
        if (inside && !this.disabled())
            this.rootRef()
                .nativeElement.querySelector<HTMLInputElement>(".date-time-picker-input")
                ?.focus();
    });

    protected openDialog(): void {
        if (this.disabled() || this.readOnly()) return;
        // Remember what opened the dialog — the field on Alt+ArrowDown, the
        // trigger button on a click — so closeDialog can put focus back
        // there, per the APG dialog rule.
        const active = document.activeElement;
        this.openerEl =
            active instanceof HTMLElement && this.rootRef().nativeElement.contains(active)
                ? active
                : (this.buttonRef().element ?? null);
        this.limitMessage.set("");
        this.deviceToday.set(todayIso());
        const today = this.shownToday();
        const pendingDate = this.committed().date || this.nearestSelectable(today);
        this.pendingDate.set(pendingDate);
        this.pendingTime.set(this.committed().time || this.defaultTime());
        const cursor = pendingDate || this.clampDay(today);
        this.cursor.set(cursor);
        const anchor = parseIsoDate(cursor);
        if (anchor) {
            this.viewStart.set(calendarMonthStart(formatIsoDate(anchor), this.calendar()));
        }
        this.open.set(true);
        // Render first, focus second: until change detection runs, the
        // dialog still carries `hidden`, and focusing into a hidden subtree
        // is a no-op in a real browser.
        this.cdr.detectChanges();
        this.focusInitial();
    }

    /** Where an unset time starts: now, snapped down to the step. */
    private defaultTime(): string {
        if (!this.usesTime()) return "";
        const now = new Date();
        const step = Math.max(1, this.minuteStep());
        return formatIsoTime({
            hour: now.getHours(),
            minute: Math.floor(now.getMinutes() / step) * step,
        });
    }

    /** Focus the grid cursor, or the first control when there is no grid. */
    private focusInitial(): void {
        if (!this.open()) return;
        if (this.usesDate()) {
            this.focusCursor();
            return;
        }
        this.focusables()[0]?.focus?.();
    }

    protected closeDialog(refocus = true): void {
        if (!this.open()) return;
        this.open.set(false);
        if (refocus) {
            const target = this.openerEl ?? this.buttonRef().element;
            queueMicrotask(() => target?.focus?.());
        }
    }

    /**
     * The value a pending day and time make, or `""` when Confirm must not commit them. An incomplete datetime is not
     * committed: half a timestamp is not a smaller truth, it is a different one. Nor is a day that the limits or
     * `isDateDisabled` refuse now, which may be since it was chosen (tasks.md P98-T3). The value already committed stays.
     */
    protected confirmable(date: string, time: string): string {
        const next = joinValue(date, time, this.mode());
        if (next && next !== this.value() && this.usesDate() && this.dayDisabled(date)) return "";
        return next;
    }

    /** Commit the pending selection to `value` and notify. */
    protected commit(): void {
        if (this.disabled() || this.readOnly()) return;
        const next = this.confirmable(this.pendingDate(), this.pendingTime());
        if (!next) return;
        this.edit.set(null);
        if (next !== this.value()) {
            this.value.set(next);
            this.change.emit(next);
        }
        this.closeDialog();
    }

    protected clear(): void {
        if (this.disabled() || this.readOnly()) return;
        this.edit.set(null);
        if (this.value() !== "") {
            this.value.set("");
            this.change.emit("");
        }
        this.closeDialog();
    }

    // ---------------------------------------------------------------
    // Grid navigation
    // ---------------------------------------------------------------

    /**
     * Move the cursor, paging the view when the target is off-screen.
     *
     * Disabled days are still reachable — the cursor lands on them and the
     * button is `aria-disabled` (so it takes real focus and announces), so
     * arrowing across a blocked range works. A move past `min` or `max`
     * lands on the limit and says so. Refusing it instead stranded the
     * keyboard once the cursor was outside the window, because every move
     * was refused.
     */
    private moveCursor(requested: string): void {
        this.placeCursor(this.landOn(requested), true);
    }

    /** Put the cursor on `isoDate` and show its month. */
    private placeCursor(isoDate: string, focus: boolean): void {
        this.cursor.set(isoDate);
        if (parseIsoDate(isoDate)) {
            this.viewStart.set(calendarMonthStart(isoDate, this.calendar()));
        }
        if (!focus) return;
        // Synchronous render-then-focus: when the cursor crossed into a new
        // month, the cell it needs does not exist until change detection has
        // run — see `cdr`.
        this.cdr.detectChanges();
        this.focusCursor();
    }

    private announceLimit(limit: "min" | "max"): void {
        const date = limit === "min" ? this.min() : this.max();
        this.limitMessage.set((date && this.labels().rangeLimit?.(limit, date)) || "");
    }

    /** `isoDate`, or the limit it is past, announcing that limit. */
    private landOn(isoDate: string): string {
        const min = this.min();
        const max = this.max();
        if (min && isoDate < min) {
            this.announceLimit("min");
            return min;
        }
        if (max && isoDate > max) {
            this.announceLimit("max");
            return max;
        }
        this.limitMessage.set("");
        return isoDate;
    }

    // Which step buttons can go no further. They stay focusable (aria-disabled), so reaching a limit never drops focus.
    protected readonly atMinMonth = computed(() => !!this.min() && this.viewStart() <= this.min());
    protected readonly atMaxMonth = computed(
        () => !!this.max() && calendarAddMonths(this.viewStart(), 1, this.calendar()) > this.max(),
    );
    protected readonly atMinDay = computed(
        () => !!this.min() && !!this.cursor() && this.cursor() <= this.min(),
    );
    protected readonly atMaxDay = computed(
        () => !!this.max() && !!this.cursor() && this.cursor() >= this.max(),
    );

    private focusCursor(): void {
        if (!this.open()) return;
        const dialogEl = this.dialogRef()?.nativeElement;
        const cursor = this.cursor();
        if (!dialogEl || !cursor) return;
        // An attribute selector, not `#id`: the id is not on this element, and
        // a value we generated as `YYYY-MM-DD` needs no escaping.
        const el = dialogEl.querySelector<HTMLElement>(`[data-date="${cursor}"]`);
        // Guard the METHODS, not only the element. jsdom implements no
        // `scrollIntoView`, and an unguarded call throws from inside a
        // keydown handler — where it stays invisible to a green suite.
        el?.focus?.();
        el?.scrollIntoView?.({ block: "nearest" });
    }

    protected selectDay(isoDate: string): void {
        if (this.disabled() || this.readOnly()) return;
        if (this.dayDisabled(isoDate)) return;
        this.pendingDate.set(isoDate);
        this.cursor.set(isoDate);
        if (this.commitOnDay()) this.commit();
    }

    protected shiftMonth(delta: number): void {
        // Refocus the cursor only when focus is already in the grid: grid
        // paging (PageUp/PageDown, or a browser that focused nothing on
        // click) must carry focus, or it dies with the unrendered cell —
        // but a header button must keep focus, or its user is yanked into
        // the grid after one activation and cannot page twice.
        const hadGridFocus =
            this.gridRef()?.nativeElement.contains(document.activeElement) === true;
        // A button whose limit is already on screen stops there. A page key in the grid goes on to the limit itself.
        if (!hadGridFocus && (delta < 0 ? this.atMinMonth() : this.atMaxMonth())) {
            this.announceLimit(delta < 0 ? "min" : "max");
            return;
        }
        this.showMonth(calendarAddMonths(this.viewStart(), delta, this.calendar()), hadGridFocus);
    }

    /**
     * Show the month starting on `start`, carrying the cursor into it rather than leaving the roving tabindex on a cell
     * that is no longer rendered, and never past `min` or `max`.
     */
    private showMonth(start: string, focus = false): void {
        const dayOfMonth = parseIsoDate(this.cursor())
            ? Math.min(
                  calendarDay(this.cursor(), this.calendar()),
                  calendarMonthLength(start, this.calendar()),
              )
            : 1;
        this.placeCursor(this.landOn(addDays(start, dayOfMonth - 1)), focus);
    }

    // The month and year selects, in the picker's own calendar, limited by `min` and `max`. Nothing is worked out
    // until the dialog is open and their labels are given.

    protected readonly yearStart = computed(() =>
        calendarYearStart(this.viewStart(), this.calendar()),
    );

    private calendarText(isoDate: string, options: Intl.DateTimeFormatOptions): string {
        return new Intl.DateTimeFormat(
            calendarLocale(this.locale() || undefined, this.calendar()),
            { ...options, timeZone: "UTC" },
        ).format(new Date(`${isoDate}T00:00:00Z`));
    }

    private monthName(start: string): string {
        return this.calendarText(start, { month: "long" });
    }

    protected readonly monthOptions = computed(() => {
        if (!this.open() || !this.labels().month) return [];
        const min = this.min();
        const max = this.max();
        const calendar = this.calendar();
        return calendarYearMonths(this.yearStart(), calendar).map((start) => ({
            value: start,
            label: this.monthName(start),
            disabled:
                (!!max && start > max) || (!!min && calendarAddMonths(start, 1, calendar) <= min),
        }));
    });

    protected readonly yearOptions = computed(() => {
        if (!this.open() || !this.labels().year) return [];
        const min = this.min();
        const max = this.max();
        const calendar = this.calendar();
        const years = [this.yearStart()];
        for (let i = 0; i < YEARS_EACH_WAY || min; i++) {
            if (min && years[0] <= min) break;
            years.unshift(calendarAddYears(years[0], -1, calendar));
        }
        for (let i = 0; i < YEARS_EACH_WAY || max; i++) {
            const next = calendarAddYears(years[years.length - 1], 1, calendar);
            if (max && next > max) break;
            years.push(next);
        }
        return years.map((start) => ({
            value: start,
            label: this.calendarText(start, { year: "numeric" }),
        }));
    });

    protected onMonthSelect(event: Event): void {
        this.showMonth((event.target as HTMLSelectElement).value);
    }

    /** The same month in another year: by name, because a leap year moves the numbers; by place when it has no such month. */
    protected onYearSelect(event: Event): void {
        const start = (event.target as HTMLSelectElement).value;
        const months = calendarYearMonths(start, this.calendar());
        const place = calendarYearMonths(this.yearStart(), this.calendar()).indexOf(
            this.viewStart(),
        );
        const name = this.monthName(this.viewStart());
        this.showMonth(
            months.find((month) => this.monthName(month) === name) ??
                months[Math.min(place, months.length - 1)],
        );
    }

    protected shiftYear(delta: number): void {
        this.shiftMonth(delta * 12);
    }

    /**
     * Week/day steps are the fine end of the header: unlike month/year,
     * which move the GRID and merely carry the cursor, these move the
     * pending day itself by ±7 / ±1 civil days and page the grid only
     * when the new day leaves the shown month. A step past `min` or
     * `max` lands on the limit, as an arrow key does; a step onto a vetoed day moves the
     * cursor — vetoed days are reachable, as with the arrow keys — but
     * leaves the pending selection where it was. No commit even under
     * `confirmOnSelect`.
     */
    protected shiftDays(delta: number): void {
        const from = parseIsoDate(this.cursor()) ? this.cursor() : this.pendingDate();
        if (!from) return;
        if (delta < 0 ? this.atMinDay() : this.atMaxDay()) {
            this.announceLimit(delta < 0 ? "min" : "max");
            return;
        }
        const next = this.landOn(addDays(from, delta));
        const hadGridFocus =
            this.gridRef()?.nativeElement.contains(document.activeElement) === true;
        if (!this.dayDisabled(next)) this.pendingDate.set(next);
        this.placeCursor(next, hadGridFocus);
    }

    protected onTimeZoneSelect(event: Event): void {
        if (this.disabled() || this.readOnly()) {
            (event.target as HTMLSelectElement).value = this.timeZone();
            return;
        }
        this.timeZone.set((event.target as HTMLSelectElement).value);
    }

    /**
     * A plain index expression (`timeZoneLabels()[zone] ?? zone`) trips
     * NG8102: without `noUncheckedIndexedAccess`, TypeScript types a
     * `Record<string, string>` index as always `string`, so the compiler
     * sees the `??` as dead code even though a real, unlisted zone id is
     * exactly the case it exists for. The cast documents that the index
     * genuinely can miss.
     */
    protected zoneLabel(zone: string): string {
        return (this.timeZoneLabels() as Record<string, string | undefined>)[zone] ?? zone;
    }

    protected onGridKeydown(event: KeyboardEvent): void {
        if (!pickerKeyAvailable(event)) return;
        switch (logicalKey(event.key, isRtl(this.gridRef()?.nativeElement))) {
            case "ArrowLeft":
                event.preventDefault();
                this.moveCursor(addDays(this.cursor(), -1));
                break;
            case "ArrowRight":
                event.preventDefault();
                this.moveCursor(addDays(this.cursor(), 1));
                break;
            case "ArrowUp":
                event.preventDefault();
                this.moveCursor(addDays(this.cursor(), -7));
                break;
            case "ArrowDown":
                event.preventDefault();
                this.moveCursor(addDays(this.cursor(), 7));
                break;
            case "Home": {
                event.preventDefault();
                const offset = (weekdayOf(this.cursor()) - this.weekStart() + 7) % 7;
                this.moveCursor(addDays(this.cursor(), -offset));
                break;
            }
            case "End": {
                event.preventDefault();
                const offset = (weekdayOf(this.cursor()) - this.weekStart() + 7) % 7;
                this.moveCursor(addDays(this.cursor(), 6 - offset));
                break;
            }
            case "PageUp":
                event.preventDefault();
                if (event.shiftKey) this.shiftYear(-1);
                else this.shiftMonth(-1);
                break;
            case "PageDown":
                event.preventDefault();
                if (event.shiftKey) this.shiftYear(1);
                else this.shiftMonth(1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                this.selectDay(this.cursor());
                break;
            default:
                break;
        }
    }

    // ---------------------------------------------------------------
    // Dialog keys and the focus trap
    // ---------------------------------------------------------------

    /** Everything tabbable inside the dialog, in DOM order. */
    private focusables(): HTMLElement[] {
        const dialogEl = this.dialogRef()?.nativeElement;
        if (!dialogEl) return [];
        return Array.from(
            dialogEl.querySelectorAll<HTMLElement>(
                'button:not([disabled]):not([tabindex="-1"]), select:not([disabled])',
            ),
        );
    }

    protected onDialogKeydown(event: KeyboardEvent): void {
        if (!pickerKeyAvailable(event)) return;
        if (event.key === "Escape") {
            event.preventDefault();
            // Escape discards: `value` is untouched, so the field still shows
            // whatever was committed before the dialog opened.
            this.closeDialog();
            return;
        }
        if (event.key !== "Tab") return;

        // The trap. `aria-modal="true"` is a promise that focus cannot reach
        // the page behind the dialog, and it is a promise the browser does
        // not keep for us: an untrapped aria-modal dialog tells a screen
        // reader the rest of the page is inert while Tab quietly walks into
        // it.
        //
        // Every Tab is moved here, not only those at the two ends: Safari's
        // Tab skips buttons, so it passed the last button without stopping
        // there and left the dialog.
        const all = this.focusables();
        if (all.length === 0) return;
        event.preventDefault();
        const step = event.shiftKey ? -1 : 1;
        let index = all.indexOf(document.activeElement as HTMLElement);
        if (index < 0 && event.shiftKey) index = 0;
        for (let i = 0; i < all.length; i++) {
            index = (index + step + all.length) % all.length;
            all[index].focus?.();
            // A control the app hides with CSS takes no focus: go on to the next.
            if (document.activeElement === all[index]) return;
        }
    }

    // ---------------------------------------------------------------
    // Text field
    // ---------------------------------------------------------------

    /** Default text parsing, per mode. */
    private parseTypedForMode(text: string): string | null {
        if (this.mode() === "time") return parseTimeInput(text, this.locale() || undefined);
        if (this.mode() === "date") return parseDateInput(text, this.locale() || undefined);
        // datetime: both halves, split by parseDateTimeInput (tasks.md P72-T7).
        return parseDateTimeInput(text, this.locale() || undefined);
    }

    protected onInput(event: Event): void {
        if (this.disabled() || this.readOnly()) return;
        const text = (event.target as HTMLInputElement).value;
        this.edit.set({ text, checked: false });
    }

    /** Typed text as an ISO value: `""` when blank, `null` when it is not a date and time this picker takes. */
    private readTyped(text: string): string | null {
        if (!text.trim()) return "";
        const parser = this.parseInput();
        const parsed = parser ? parser(text) : this.parseTypedForMode(text);
        if (!parsed) return null;
        // Parseable but out of bounds has the same outcome as unparseable: the text stays put and the field is marked
        // invalid, rather than being silently snapped to some nearby legal date the user never typed.
        const { date } = splitValue(parsed, this.mode());
        return this.usesDate() && date && this.dayDisabled(date) ? null : parsed;
    }

    /** Resolve typed text on blur or Enter. */
    protected resolveTyped(): void {
        if (this.disabled() || this.readOnly()) return;
        const text = this.typed();
        if (text === null) return;
        const next = this.readTyped(text);
        if (next === null) {
            this.edit.set({ text, checked: true });
            this.invalidInput.emit(text);
            return;
        }
        this.edit.set(null);
        if (next !== this.value()) {
            this.value.set(next);
            this.change.emit(next);
        }
    }

    protected onFieldKeydown(event: KeyboardEvent): void {
        // While an input method composes, its keys are its own: Enter confirms the characters, Escape drops them (P98-T12).
        if (!pickerKeyAvailable(event, true)) return;
        if (event.key === "Enter") {
            event.preventDefault();
            this.resolveTyped();
        } else if (event.key === "ArrowDown" && event.altKey) {
            // The platform convention for "open the picker" from a field,
            // matching <input type="date"> in every major browser.
            event.preventDefault();
            this.openDialog();
        } else if (event.key === "Escape" && this.typed() !== null) {
            // Discard the pending edit and show the committed value again —
            // the same contract Escape has inside the dialog. Stops
            // propagating so a surrounding dialog does not also close on
            // what was, to the user, a text-editing keystroke. When no edit
            // is pending the key is left alone.
            event.preventDefault();
            event.stopPropagation();
            this.edit.set(null);
        }
    }

    // ---------------------------------------------------------------
    // Time selects
    // ---------------------------------------------------------------

    protected setHour(hour: number): void {
        this.pendingTime.set(formatIsoTime({ hour, minute: this.pendingMinute() }));
    }

    protected setMinute(minute: number): void {
        this.pendingTime.set(formatIsoTime({ hour: this.pendingHour(), minute }));
    }

    /** Cross between AM and PM without changing the minute of the hour. */
    protected setMeridiem(pm: boolean): void {
        this.setHour((this.pendingHour() % 12) + (pm ? 12 : 0));
    }

    // ---------------------------------------------------------------
    // Shortcuts
    // ---------------------------------------------------------------

    protected applyShortcut(shortcut: DateTimeShortcut): void {
        if (this.disabled() || this.readOnly()) return;
        const base = this.today() || todayIso();
        let target = shortcut.date ?? base;
        if (shortcut.days !== undefined) target = addDays(base, shortcut.days);
        else if (shortcut.months !== undefined) {
            target = addMonths(base, shortcut.months);
        }
        // A shortcut to a blocked date does nothing rather than landing
        // somewhere near it: "+4 weeks" that quietly means "+27 days" is a
        // booking error waiting to happen.
        if (this.dayDisabled(target)) return;

        this.pendingDate.set(target);
        this.cursor.set(target);
        const parsed = parseIsoDate(target);
        if (parsed) {
            this.viewStart.set(calendarMonthStart(formatIsoDate(parsed), this.calendar()));
        }
        this.shortcut.emit({ id: shortcut.id, isoDate: target });
        if (this.commitOnDay()) this.commit();
        else {
            // Render-then-focus: the shortcut may have paged to a month whose
            // cells do not exist until change detection has run. See `cdr`.
            this.cdr.detectChanges();
            this.focusCursor();
        }
    }

    // ---------------------------------------------------------------
    // Dismissal
    // ---------------------------------------------------------------

    protected onDocumentClick(event: Event): void {
        if (!this.open()) return;
        const target = event.target as Node | null;
        if (!target) return;
        // Anything outside the dialog closes it — including the component's
        // own text field. The dialog says aria-modal="true", and a modal
        // that stays open while the user edits the field behind it is
        // telling assistive technology one thing and doing another. The
        // trigger button is exempt because its own handler already toggles.
        if (
            this.dialogRef().nativeElement.contains(target) ||
            (this.buttonRef().element?.contains(target) ?? false)
        ) {
            return;
        }
        this.closeDialog(false);
    }
}
