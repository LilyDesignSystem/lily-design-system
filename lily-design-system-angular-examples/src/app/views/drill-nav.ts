import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { Button } from "../components/Button";
import { Drawer } from "../components/Drawer";
import { DrillBackButton } from "../components/DrillBackButton";
import { DrillButton } from "../components/DrillButton";
import { DrillList } from "../components/DrillList";
import { DrillListItem } from "../components/DrillListItem";
import { DrillNav } from "../components/DrillNav";

// Drill navigation in a modal drawer (tasks.md P66-T3): one level shown at a time, a way back, focus moving with the
// level, and Escape closing the whole drawer. e2e/drill-nav.spec.ts checks it in a real browser.
@Component({
    selector: "lily-drill-nav-page",
    standalone: true,
    imports: [Button, Drawer, DrillBackButton, DrillButton, DrillList, DrillListItem, DrillNav],
    template: `
    <article class="page-wrapper">
      <h1>Drill navigation</h1>
      <p>A drawer with more links than fit one list. A button opens the level below, the back button returns, and Escape closes the drawer.</p>
      <lily-button (click)="open.set(true)">All services</lily-button>
      <lily-drawer label="All services" [(open)]="open">
        <lily-button (click)="open.set(false)">Close</lily-button>
        <lily-drill-nav label="Services" [(path)]="path">
          <ol lily-drill-list>
            <li lily-drill-list-item>
                <a href="#urgent-care">Urgent care</a>
            </li>
            <li lily-drill-list-item value="appointments">
                <button lily-drill-button>Appointments</button>
                <ol lily-drill-list label="Appointments">
                    <li lily-drill-list-item>
                        <button lily-drill-back-button label="Back to all services">All services</button>
                    </li>
                    <li lily-drill-list-item>
                        <a href="#appointments">All appointments</a>
                    </li>
                    <li lily-drill-list-item value="clinics">
                        <button lily-drill-button>Clinics</button>
                        <ol lily-drill-list label="Clinics">
                            <li lily-drill-list-item>
                                <button lily-drill-back-button label="Back to appointments">Appointments</button>
                            </li>
                            <li lily-drill-list-item>
                                <a href="#physiotherapy">Physiotherapy</a>
                            </li>
                            <li lily-drill-list-item>
                                <a href="#dietetics">Dietetics</a>
                            </li>
                        </ol>
                    </li>
                </ol>
            </li>
            <li lily-drill-list-item value="records">
                <button lily-drill-button>Health records</button>
                <ol lily-drill-list label="Health records">
                    <li lily-drill-list-item>
                        <button lily-drill-back-button label="Back to all services">All services</button>
                    </li>
                    <li lily-drill-list-item>
                        <a href="#medicines">Medicines</a>
                    </li>
                    <li lily-drill-list-item>
                        <a href="#results">Test results</a>
                    </li>
                </ol>
            </li>
          </ol>
        </lily-drill-nav>
      </lily-drawer>
    </article>
  `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DrillNavPage {
    protected open = signal(false);
    // Kept here, so the drawer reopens at the level it was left on.
    protected path = signal<string[]>([]);
}
