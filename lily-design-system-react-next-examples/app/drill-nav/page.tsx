"use client";

// Drill navigation in a modal drawer (tasks.md P66-T3): one level shown at a time, a way back, focus moving with the
// level, and Escape closing the whole drawer. e2e/drill-nav.spec.ts checks it in a real browser.
import { useState } from "react";
import Button from "@lily/Button";
import Drawer from "@lily/Drawer";
import DrillBackButton from "@lily/DrillBackButton";
import DrillButton from "@lily/DrillButton";
import DrillList from "@lily/DrillList";
import DrillListItem from "@lily/DrillListItem";
import DrillNav from "@lily/DrillNav";

export default function DrillNavPage() {
    const [open, setOpen] = useState(false);
    // Kept here, so the drawer reopens at the level it was left on.
    const [path, setPath] = useState<string[]>([]);

    return (
        <main className="page-wrapper">
            <h1>Drill navigation</h1>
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
                <DrillNav
                    label="Services"
                    path={path}
                    onChange={setPath}
                >
                    <DrillList>
                        <DrillListItem>
                            <a href="#urgent-care">Urgent care</a>
                        </DrillListItem>
                        <DrillListItem value="appointments">
                            <DrillButton>Appointments</DrillButton>
                            <DrillList label="Appointments">
                                <DrillListItem>
                                    <DrillBackButton label="Back to all services">
                                        All services
                                    </DrillBackButton>
                                </DrillListItem>
                                <DrillListItem>
                                    <a href="#appointments">All appointments</a>
                                </DrillListItem>
                                <DrillListItem value="clinics">
                                    <DrillButton>Clinics</DrillButton>
                                    <DrillList label="Clinics">
                                        <DrillListItem>
                                            <DrillBackButton label="Back to appointments">
                                                Appointments
                                            </DrillBackButton>
                                        </DrillListItem>
                                        <DrillListItem>
                                            <a href="#physiotherapy">Physiotherapy</a>
                                        </DrillListItem>
                                        <DrillListItem>
                                            <a href="#dietetics">Dietetics</a>
                                        </DrillListItem>
                                    </DrillList>
                                </DrillListItem>
                            </DrillList>
                        </DrillListItem>
                        <DrillListItem value="records">
                            <DrillButton>Health records</DrillButton>
                            <DrillList label="Health records">
                                <DrillListItem>
                                    <DrillBackButton label="Back to all services">
                                        All services
                                    </DrillBackButton>
                                </DrillListItem>
                                <DrillListItem>
                                    <a href="#medicines">Medicines</a>
                                </DrillListItem>
                                <DrillListItem>
                                    <a href="#results">Test results</a>
                                </DrillListItem>
                            </DrillList>
                        </DrillListItem>
                    </DrillList>
                </DrillNav>
            </Drawer>
        </main>
    );
}
