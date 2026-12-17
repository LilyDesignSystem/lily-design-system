"use client";

// A page header and a sticky footer (tasks.md P96-T13, ported from the SvelteKit reference in P96-T42): the PageHeader
// composition (Header with a native heading, a summary, a primary action, secondary actions and a notice) and the
// StickyFooter composition (Footer with notices and the form's actions).
//
// This page is the app: it decides when the footer is pinned (a screen at least 31.25rem tall, so a short screen gets
// the footer back in the flow), and it takes the footer's measured size and sets --lily-fixed-bar-block-end on the
// root, which the themes turn into scroll-padding, so the last field is never hidden behind the footer (WCAG 2.2 SC
// 2.4.11). The buttons above the form add and clear notices and hide the actions, to show the footer scrolling its
// notices and collapsing when empty. e2e/page-header-and-sticky-footer.spec.ts checks it.

import { useEffect, useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import CheckboxInput from "@lily/CheckboxInput";
import PageHeader from "@/lib/compositions/PageHeader";
import StickyFooter from "@/lib/compositions/StickyFooter";
import { TextField, TextAreaField } from "@/lib/compositions/fields";
import { useMediaQuery } from "@/lib/compositions/hooks";

export default function PageHeaderAndStickyFooter() {
    const tall = useMediaQuery("(min-height: 31.25rem)");
    const [footerNotices, setFooterNotices] = useState<string[]>([
        "This roadmap is not published. People outside your team cannot see it.",
    ]);
    const [showActions, setShowActions] = useState(true);
    const [footerSize, setFooterSize] = useState(0);
    const [saved, setSaved] = useState("");

    // The app owns the root custom property: the footer only reports its size.
    useEffect(() => {
        const root = document.documentElement.style;
        root.setProperty("--lily-fixed-bar-block-end", `${footerSize}px`);
        return () => {
            root.removeProperty("--lily-fixed-bar-block-end");
        };
    }, [footerSize]);

    function addNotice() {
        setFooterNotices((notices) => [
            ...notices,
            `Notice ${notices.length + 1}: two items on this roadmap have no owner yet, so they will not appear in the weekly summary.`,
        ]);
    }

    function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaved("Your changes to the roadmap were saved.");
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>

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
                        <Button type="button">Archive</Button>
                    </>
                }
                notices={<p>Draft: changes are seen only by your team until you publish.</p>}
            />

            <fieldset className="fieldset">
                <legend>Try the footer</legend>
                <Button
                    type="button"
                    onClick={addNotice}
                >
                    Add a notice
                </Button>
                <Button
                    type="button"
                    onClick={() => setFooterNotices([])}
                >
                    Clear the notices
                </Button>
                <label>
                    <CheckboxInput
                        checked={showActions}
                        onChange={setShowActions}
                    />{" "}
                    Show the save actions
                </label>
            </fieldset>

            <form onSubmit={onSubmit}>
                <TextField
                    label="Title"
                    initial="Cardiac care"
                />
                <TextAreaField
                    label="Summary"
                    description="One or two sentences for the roadmap's card."
                    rows={3}
                />
                <TextField
                    label="Start"
                    type="date"
                />
                <TextField
                    label="End"
                    type="date"
                />
                <TextField label="Owner" />
                <TextField
                    label="Contact email"
                    type="email"
                    autoComplete="email"
                />
                <TextField label="Budget code" />
                <TextAreaField
                    label="Notes for the team"
                    className="last-field"
                    rows={4}
                />

                <StickyFooter
                    pinned={tall}
                    noticesLabel="Notices"
                    onMeasure={setFooterSize}
                    notices={footerNotices.map((notice, index) => (
                        <p
                            key={index}
                            className="footer-notice"
                        >
                            {notice}
                        </p>
                    ))}
                    actions={
                        showActions && (
                            <>
                                <Button type="submit">Save changes</Button>
                                <Button type="reset">Cancel</Button>
                            </>
                        )
                    }
                />
            </form>
            <p role="status">{saved}</p>
        </main>
    );
}
