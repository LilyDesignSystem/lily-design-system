import type { JSX } from "@solidjs/web";
import { createSignal } from "solid-js";
import {
    BackLink,
    Button,
    Drawer,
    NestBackButton,
    NestButton,
    NestList,
    NestListItem,
    NestNav,
} from "@lilydesignsystem/solid-headless";

// Nest navigation in a modal drawer (tasks.md P66, P70-T2), ported from the SvelteKit reference: one level shown at a
// time, a way back, focus moving with the level, and Escape closing the whole drawer. e2e/nest-nav.spec.ts checks it.
// Each link says aria-current="false": Solid Router would mark every same-page link current, as it ignores the hash.

export default function NestNavDemo(): JSX.Element {
    const [open, setOpen] = createSignal(false);
    // Kept here, so the drawer reopens at the level it was left on.
    const [path, setPath] = createSignal<string[]>([]);

    return (
        <main class="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Nest navigation</h1>
            <p>
                A drawer with more links than fit one list. A button opens the level below, the back
                button returns, and Escape closes the drawer.
            </p>

            <Button onClick={() => setOpen(true)}>All services</Button>

            <Drawer
                label="All services"
                open={open()}
                onChange={setOpen}
            >
                <Button onClick={() => setOpen(false)}>Close</Button>
                <NestNav
                    label="Services"
                    path={path()}
                    onChange={setPath}
                >
                    <NestList>
                        <NestListItem>
                            <a
                                href="#urgent-care"
                                aria-current="false"
                            >
                                Urgent care
                            </a>
                        </NestListItem>
                        <NestListItem value="appointments">
                            <NestButton>Appointments</NestButton>
                            <NestList label="Appointments">
                                <NestListItem>
                                    <NestBackButton label="Back to all services">
                                        All services
                                    </NestBackButton>
                                </NestListItem>
                                <NestListItem>
                                    <a
                                        href="#appointments"
                                        aria-current="false"
                                    >
                                        All appointments
                                    </a>
                                </NestListItem>
                                <NestListItem value="clinics">
                                    <NestButton>Clinics</NestButton>
                                    <NestList label="Clinics">
                                        <NestListItem>
                                            <NestBackButton label="Back to appointments">
                                                Appointments
                                            </NestBackButton>
                                        </NestListItem>
                                        <NestListItem>
                                            <a
                                                href="#physiotherapy"
                                                aria-current="false"
                                            >
                                                Physiotherapy
                                            </a>
                                        </NestListItem>
                                        <NestListItem>
                                            <a
                                                href="#dietetics"
                                                aria-current="false"
                                            >
                                                Dietetics
                                            </a>
                                        </NestListItem>
                                    </NestList>
                                </NestListItem>
                            </NestList>
                        </NestListItem>
                        <NestListItem value="records">
                            <NestButton>Health records</NestButton>
                            <NestList label="Health records">
                                <NestListItem>
                                    <NestBackButton label="Back to all services">
                                        All services
                                    </NestBackButton>
                                </NestListItem>
                                <NestListItem>
                                    <a
                                        href="#medicines"
                                        aria-current="false"
                                    >
                                        Medicines
                                    </a>
                                </NestListItem>
                                <NestListItem>
                                    <a
                                        href="#results"
                                        aria-current="false"
                                    >
                                        Test results
                                    </a>
                                </NestListItem>
                            </NestList>
                        </NestListItem>
                    </NestList>
                </NestNav>
            </Drawer>
        </main>
    );
}
