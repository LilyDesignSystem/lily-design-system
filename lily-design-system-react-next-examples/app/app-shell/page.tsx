"use client";

// An app shell (tasks.md P96-T14, ported from the SvelteKit reference in P96-T42): the AppShell composition with a skip
// link, the app's Header, a labelled navigation landmark in a foldable column on a wide screen or a drawer on a narrow
// one, main, a complementary Sidebar and the app's footer. Inside main, the PageHeader and StickyFooter compositions
// (P96-T13).
//
// This page is the app, and supplies what the shell never decides:
// - the desktop and tall-screen media queries;
// - the navigation width and fold the person saved (localStorage here; a real app may keep them on the server);
// - the measured header and footer sizes, which the shell turns into --lily-fixed-bar-block-start / -end.
// The root layout (site-chrome.tsx) leaves this route without its own skip link, pickers and footer, so the shell's
// skip link is the first Tab stop. e2e/app-shell.spec.ts checks it.

import { useEffect, useRef, useState, type FormEvent } from "react";
import Header from "@lily/Header";
import Footer from "@lily/Footer";
import Button from "@lily/Button";
import AppShell from "@/lib/compositions/AppShell";
import PageHeader from "@/lib/compositions/PageHeader";
import StickyFooter from "@/lib/compositions/StickyFooter";
import { TextField, TextAreaField } from "@/lib/compositions/fields";
import { useBlockSize, useMediaQuery } from "@/lib/compositions/hooks";

const WIDTH_KEY = "lily-example-app-shell-navigation-width";
const FOLDED_KEY = "lily-example-app-shell-navigation-folded";
const MIN_WIDTH = 208;
const MAX_WIDTH = 400;
const DEFAULT_WIDTH = 256;

const clamp = (value: number) => Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(value)));

function keep(key: string, value: string) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Not kept, but still applied for this visit.
    }
}

export default function AppShellPage() {
    const desktop = useMediaQuery("(min-width: 64rem)");
    const tall = useMediaQuery("(min-height: 31.25rem)");
    const [navigationWidth, setNavigationWidth] = useState(DEFAULT_WIDTH);
    const [folded, setFolded] = useState(false);
    const [headerSize, setHeaderSize] = useState(0);
    const [footerSize, setFooterSize] = useState(0);
    const [saved, setSaved] = useState("");
    const header = useRef<HTMLElement>(null);
    useBlockSize(header, setHeaderSize, [desktop]);

    // The saved preferences, read once in the browser; a value that cannot be read leaves the default.
    useEffect(() => {
        try {
            const stored = localStorage.getItem(WIDTH_KEY);
            const width = Number(stored);
            if (stored !== null && Number.isFinite(width)) setNavigationWidth(clamp(width));
            setFolded(localStorage.getItem(FOLDED_KEY) === "true");
        } catch {
            // Private browsing: the defaults apply for this visit.
        }
    }, []);

    function fold(value: boolean) {
        setFolded(value);
        keep(FOLDED_KEY, String(value));
    }

    function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaved("Your changes to the roadmap were saved.");
    }

    return (
        <AppShell
            skipLabel="Skip to main content"
            navigationLabel="Roadmaps"
            menuLabel="Menu"
            foldLabel="Navigation panel"
            complementaryLabel="Layout preferences"
            desktop={desktop}
            pinned={tall}
            navigationWidth={navigationWidth}
            headerBlockSize={headerSize}
            footerBlockSize={footerSize}
            folded={folded}
            onFoldedChange={fold}
            header={(menuButton) => (
                <Header
                    ref={header}
                    label="Roadmaps service"
                    className="app-shell-bar"
                >
                    <div className="app-shell-header-bar">
                        {menuButton}
                        <a href="/app-shell">Roadmaps</a>
                        <span>Signed in as Alex Rivera</span>
                    </div>
                </Header>
            )}
            navigation={
                <ul>
                    <li>
                        <a href="#roadmap-details">Roadmap details</a>
                    </li>
                    <li>
                        <a href="#roadmap-people">People</a>
                    </li>
                    <li>
                        <a href="#roadmap-notes">Notes</a>
                    </li>
                    <li>
                        <a href="/">All examples</a>
                    </li>
                </ul>
            }
            complementary={
                <>
                    <h2>Layout preferences</h2>
                    <label htmlFor="navigation-width">Navigation width, in pixels</label>
                    <input
                        id="navigation-width"
                        className="range-input"
                        type="range"
                        min={MIN_WIDTH}
                        max={MAX_WIDTH}
                        step="8"
                        value={navigationWidth}
                        onChange={(event) => {
                            const width = clamp(Number(event.currentTarget.value));
                            setNavigationWidth(width);
                            keep(WIDTH_KEY, String(width));
                        }}
                    />
                    <p>The width and the fold are kept on this device.</p>
                </>
            }
            footer={
                <Footer>
                    <p>
                        Roadmaps is an example service. <a href="/">All examples</a>
                    </p>
                </Footer>
            }
        >
            <PageHeader
                heading={<h1>Edit the cardiac care roadmap</h1>}
                summary={
                    <p>Owned by the cardiac network team. Last changed on 14 December 2026.</p>
                }
                primary={<Button type="button">Publish</Button>}
                secondary={
                    <>
                        <Button type="button">Preview</Button>
                        <Button type="button">Share</Button>
                    </>
                }
            />

            <form onSubmit={onSubmit}>
                <h2 id="roadmap-details">Roadmap details</h2>
                <TextField
                    label="Title"
                    initial="Cardiac care"
                />
                <TextAreaField
                    label="Summary"
                    rows={3}
                />
                <h2 id="roadmap-people">People</h2>
                <TextField label="Owner" />
                <TextField
                    label="Contact email"
                    type="email"
                    autoComplete="email"
                />
                <h2 id="roadmap-notes">Notes</h2>
                <TextAreaField
                    label="Notes for the team"
                    rows={4}
                />

                <StickyFooter
                    pinned={tall}
                    noticesLabel="Notices"
                    onMeasure={setFooterSize}
                    notices={<p>This roadmap is not published.</p>}
                    actions={
                        <>
                            <Button type="submit">Save changes</Button>
                            <Button type="reset">Cancel</Button>
                        </>
                    }
                />
            </form>
            <p role="status">{saved}</p>
        </AppShell>
    );
}
