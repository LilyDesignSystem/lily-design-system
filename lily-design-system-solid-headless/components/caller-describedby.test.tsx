// Components with a description or error of their own keep it when the caller adds one (tasks.md P96-T46).

import { render } from "@solidjs/testing-library";
import { Dynamic } from "@solidjs/web";
import type { Component } from "solid-js";
import { describe, expect, test } from "vitest";
import AlertDialog from "./AlertDialog";
import Coachmark from "./Coachmark";
import PopconfirmDialog from "./PopconfirmDialog";
import DateField from "./DateField";
import SignaturePad from "./SignaturePad";

const cases = [
    [
        "AlertDialog",
        AlertDialog,
        ".alert-dialog",
        { open: true, title: "Delete?", description: "Gone for good" },
    ],
    [
        "Coachmark",
        Coachmark,
        ".coachmark",
        { open: true, title: "New", description: "Gone for good", dismissLabel: "Close" },
    ],
    [
        "PopconfirmDialog",
        PopconfirmDialog,
        ".popconfirm-dialog",
        {
            open: true,
            title: "Delete?",
            description: "Gone for good",
            confirmLabel: "Yes",
            cancelLabel: "No",
        },
    ],
    [
        "DateField",
        DateField,
        ".date-field",
        {
            label: "Born",
            dayLabel: "Day",
            monthLabel: "Month",
            yearLabel: "Year",
            error: "Gone for good",
        },
    ],
    [
        "SignaturePad",
        SignaturePad,
        ".signature-pad",
        { label: "Sign", attestation: "Gone for good" },
    ],
] as const;

describe("a caller's aria-describedby is read after the component's own, not instead", () => {
    test.each(cases)("%s", (_name, Subject, selector, props) => {
        render(() => (
            <Dynamic
                component={Subject as Component<Record<string, unknown>>}
                {...props}
                aria-describedby="extra"
            />
        ));
        const root = document.querySelector(selector)!;
        const ids = root.getAttribute("aria-describedby")!.split(" ");
        expect(ids).toHaveLength(2);
        expect(ids[1]).toBe("extra");
        expect(document.getElementById(ids[0]!)!.textContent!.trim()).toBe("Gone for good");
    });
});
