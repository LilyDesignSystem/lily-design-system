"use client";

// Nest navigation in a modal drawer (tasks.md P66-T3): one level shown at a time, a way back, focus moving with the
// level, and Escape closing the whole drawer. e2e/nest-nav.spec.ts checks it in a real browser.
import { useState } from "react";
import Button from "@lily/Button";
import Drawer from "@lily/Drawer";
import NestBackButton from "@lily/NestBackButton";
import NestButton from "@lily/NestButton";
import NestList from "@lily/NestList";
import NestListItem from "@lily/NestListItem";
import NestNav from "@lily/NestNav";

export default function NestNavPage() {
    const [open, setOpen] = useState(false);
    // Kept here, so the drawer reopens at the level it was left on.
    const [path, setPath] = useState<string[]>([]);

    return (
        <main className="page-wrapper">
            <h1>Nest navigation</h1>
            <p>
                A drawer with more links than fit one list. A button opens the level below, the back
                button returns, and Escape closes the drawer.
            </p>
            <Button onClick={() => setOpen(true)}>All services</Button>
            <Drawer
                label="All services"
                open={open}
                onChange={setOpen}
            >
                <Button onClick={() => setOpen(false)}>Close</Button>
                <NestNav
                    label="Services"
                    path={path}
                    onChange={setPath}
                >
                    <NestList>
                        <NestListItem>
                            <a href="#urgent-care">Urgent care</a>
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
                                    <a href="#appointments">All appointments</a>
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
                                            <a href="#physiotherapy">Physiotherapy</a>
                                        </NestListItem>
                                        <NestListItem>
                                            <a href="#dietetics">Dietetics</a>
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
                                    <a href="#medicines">Medicines</a>
                                </NestListItem>
                                <NestListItem>
                                    <a href="#results">Test results</a>
                                </NestListItem>
                            </NestList>
                        </NestListItem>
                    </NestList>
                </NestNav>
            </Drawer>
        </main>
    );
}
