import { ChangeDetectionStrategy, Component, computed, input, output, signal } from "@angular/core";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { Combobox } from "../components/Combobox";
import { Dialog } from "../components/Dialog";
import { Drawer } from "../components/Drawer";
import { DropdownMenu } from "../components/DropdownMenu";
import { MenuItem } from "../components/MenuItem";
import { Popover } from "../components/Popover";
import { Select } from "../components/Select";
import { Tooltip } from "../components/Tooltip";

// Popups opened inside a modal (tasks.md P76-T4), ported from the SvelteKit reference. A Dialog and a Drawer each hold a
// select, a combobox, a dropdown menu, a popover and a tooltip. Each popup opens and closes inside the modal: Escape
// closes the popup first and leaves the modal open with focus inside it; a second Escape closes the modal and focus
// returns to its opener. e2e/popups-in-a-modal.spec.ts checks it by keyboard and pointer. The date-time picker helper is
// not a dependency of this app, so it is not here; see tasks.md. The help and Save buttons are plain buttons, because
// lily-button does not pass aria-expanded or aria-describedby on to its inner button.

const CLINICS = ["Riverside Health Centre", "Hillview Surgery", "Harbour Clinic"];

// One modal's contents. Each modal keeps its own state, so the dialog and the drawer never share an open popup.
@Component({
    selector: "lily-popups-in-a-modal-body",
    standalone: true,
    imports: [Button, Combobox, DropdownMenu, MenuItem, Popover, Select, Tooltip],
    template: `
        <h2>Change your appointment</h2>
        <lily-select label="Time" [(value)]="time">
            <option value="09:00">9:00</option>
            <option value="10:30">10:30</option>
            <option value="14:00">14:00</option>
        </lily-select>
        <lily-combobox
            label="Clinic"
            [(value)]="clinic"
            [(open)]="clinicOpen"
            (selected)="chosen.emit('Clinic: ' + $event)"
        >
            @for (name of matches(); track name) {
                <div role="option" aria-selected="false">{{ name }}</div>
            }
        </lily-combobox>
        <lily-dropdown-menu label="More actions" [(open)]="menuOpen">
            <lily-menu-item (click)="chosen.emit('Added to calendar')">Add to calendar</lily-menu-item>
            <lily-menu-item (click)="chosen.emit('Directions shown')">Show directions</lily-menu-item>
        </lily-dropdown-menu>
        <button type="button" class="button" [attr.aria-expanded]="helpOpen()" (click)="helpOpen.set(!helpOpen())">
            Help with times
        </button>
        <lily-popover label="Help with times" [(open)]="helpOpen">
            <p>Morning times are kept for blood tests.</p>
        </lily-popover>
        <span
            role="group"
            aria-label="Save"
            (focusin)="tipShown.set(true)"
            (focusout)="tipShown.set(false)"
            (mouseenter)="tipShown.set(true)"
            (mouseleave)="tipShown.set(false)"
        >
            <button type="button" class="button" [attr.aria-describedby]="place() + '-save-tip'">Save</button>
            <lily-tooltip [id]="place() + '-save-tip'" label="Saves the new time and clinic" [visible]="tipShown()" />
        </span>
        <lily-button (click)="closed.emit()">Close</lily-button>
    `,
    // lily-menu-item's host is an inline box around the block menuitem; display: contents takes the wrapper out of
    // layout so a pointer lands on the menuitem itself (Playwright's hit check saw the host; tasks.md P76-T4).
    styles: ["lily-menu-item { display: contents; }"],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopupsInAModalBody {
    readonly place = input.required<string>();
    readonly chosen = output<string>();
    readonly closed = output<void>();
    protected readonly time = signal("09:00");
    protected readonly clinic = signal("");
    protected readonly clinicOpen = signal(false);
    protected readonly menuOpen = signal(false);
    protected readonly helpOpen = signal(false);
    protected readonly tipShown = signal(false);
    protected readonly matches = computed(() =>
        CLINICS.filter((c) => c.toLowerCase().includes(this.clinic().toLowerCase())),
    );
}

@Component({
    selector: "lily-popups-in-a-modal-page",
    standalone: true,
    imports: [BackLink, Button, Dialog, Drawer, PopupsInAModalBody],
    template: `
        <article class="page-wrapper">
            <lily-back-link href="/">Back to examples</lily-back-link>
            <h1>Popups inside a modal</h1>
            <p>
                Change an appointment in a dialog or a drawer. Each list, menu and note opens inside it; Escape closes
                the list or menu first, and a second Escape closes the dialog or drawer.
            </p>
            <lily-button (click)="dialogOpen.set(true)">Change in a dialog</lily-button>
            <lily-button (click)="drawerOpen.set(true)">Change in a drawer</lily-button>
            <p role="status" class="popups-in-a-modal-status">{{ chosen() }}</p>
        </article>
        <lily-dialog label="Change your appointment" [(open)]="dialogOpen">
            <lily-popups-in-a-modal-body
                place="dialog"
                (chosen)="chosen.set($event)"
                (closed)="dialogOpen.set(false)"
            />
        </lily-dialog>
        <lily-drawer label="Change your appointment" side="right" [(open)]="drawerOpen">
            <lily-popups-in-a-modal-body
                place="drawer"
                (chosen)="chosen.set($event)"
                (closed)="drawerOpen.set(false)"
            />
        </lily-drawer>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class PopupsInAModal {
    protected readonly dialogOpen = signal(false);
    protected readonly drawerOpen = signal(false);
    protected readonly chosen = signal("");
}
