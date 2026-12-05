"use client";

import { useEffect, useState } from "react";
import Dialog from "@lily/Dialog";
import AlertDialog from "@lily/AlertDialog";
import Drawer from "@lily/Drawer";
import Button from "@lily/Button";
import Popover from "@lily/Popover";
import Tooltip from "@lily/Tooltip";
import SessionTimeoutExample from "./session-timeout";

export default function DialogFlowPage() {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [deleted, setDeleted] = useState(false);
    const [tip, setTip] = useState(false);

    // WCAG 1.4.13: Escape dismisses the tooltip while focus or the pointer stays on the button (tasks.md P65-T19).
    useEffect(() => {
        if (!tip) return;
        const dismiss = (event: KeyboardEvent) => {
            if (event.key === "Escape") setTip(false);
        };
        document.addEventListener("keydown", dismiss);
        return () => document.removeEventListener("keydown", dismiss);
    }, [tip]);

    function handleDelete() {
        setDeleted(true);
        setConfirmOpen(false);
    }

    return (
        <main>
            <h1>Dialog Examples</h1>

            <div>
                {/* Shown on hover and focus alike; the tooltip is inside, so the pointer can move onto it. */}
                <span
                    style={{ anchorName: "--delete-account" }}
                    onMouseEnter={() => setTip(true)}
                    onMouseLeave={() => setTip(false)}
                    onFocus={() => setTip(true)}
                    onBlur={() => setTip(false)}
                >
                    <Button
                        aria-describedby="delete-tip"
                        onClick={() => setConfirmOpen(true)}
                        disabled={deleted}
                    >
                        Delete Account
                    </Button>
                    <Tooltip
                        id="delete-tip"
                        label="Opens a confirmation dialog"
                        visible={tip}
                        style={{ positionAnchor: "--delete-account" }}
                    />
                </span>

                <Dialog
                    open={confirmOpen}
                    label="Confirm account deletion"
                    onChange={setConfirmOpen}
                >
                    <h3>Delete your account?</h3>
                    <p>This action cannot be undone. All your data will be permanently removed.</p>
                    <div>
                        <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                        <Button onClick={handleDelete}>Delete permanently</Button>
                    </div>
                </Dialog>
            </div>

            <div>
                <Button onClick={() => setAlertOpen(true)}>Show Session Warning</Button>

                <AlertDialog
                    open={alertOpen}
                    title="Session expiring"
                    onChange={setAlertOpen}
                >
                    <p>
                        Your session will expire in 5 minutes. Save your work to avoid losing
                        changes.
                    </p>
                    <Button onClick={() => setAlertOpen(false)}>Dismiss</Button>
                </AlertDialog>
            </div>

            <div>
                <Button onClick={() => setDrawerOpen(true)}>Open Help Panel</Button>

                <Drawer
                    open={drawerOpen}
                    label="Help panel"
                    side="right"
                    onChange={setDrawerOpen}
                >
                    <h3>Need help?</h3>
                    <ul>
                        <li>
                            <a href="/docs/getting-started">Getting Started</a>
                        </li>
                        <li>
                            <a href="/docs/faq">FAQ</a>
                        </li>
                        <li>
                            <a href="/docs/api">API Reference</a>
                        </li>
                    </ul>
                    <Button onClick={() => setDrawerOpen(false)}>Close</Button>
                </Drawer>
            </div>

            {deleted && <p role="status">Account has been deleted.</p>}

            <SessionTimeoutExample />
        </main>
    );
}
