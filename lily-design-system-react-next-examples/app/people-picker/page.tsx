"use client";

// A people picker: choose a roadmap's lead (tasks.md P96-T17, ported from the SvelteKit reference in P96-T42). The
// PeoplePicker composition is a native Select for a short list and a Combobox for a long one. Each person is an opaque
// id, a name and optional text that tells them apart, so the two Sam Joneses are two choices a screen reader can tell
// apart. Assigning is the page's: it shows the busy state, and when it fails it keeps the choice and passes its own
// error message to the picker. e2e/people-picker.spec.ts checks it.

import { useState } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import PeoplePicker, { type Person } from "@/lib/compositions/PeoplePicker";

const team: Person[] = [
    { id: "p-4821", name: "Alex Morgan", detail: "Delivery manager" },
    { id: "p-1093", name: "Priya Shah", detail: "Clinical lead" },
    { id: "p-2210", name: "Sam Jones", detail: "Cardiff, product owner" },
    { id: "p-7756", name: "Sam Jones", detail: "Swansea, service designer" },
    { id: "p-3307", name: "Wei Chen" },
];
const others: Person[] = [
    "Aisha Bello",
    "Bethan Lloyd",
    "Carlos Ruiz",
    "Dafydd Evans",
    "Elena Popescu",
    "Farah Khan",
    "Gareth Price",
    "Hana Sato",
    "Ifan Rees",
    "Jonas Berg",
    "Kemi Adeyemi",
    "Lucía Gómez",
    "Megan Hughes",
    "Nia Thomas",
    "Olu Okafor",
].map((name, i) => ({
    id: `p-9${String(i).padStart(3, "0")}`,
    name,
    detail: "Digital services",
}));

// The page's words for one person; the picker never joins a name and its detail itself.
const personText = (person: Person) =>
    person.detail ? `${person.name}, ${person.detail}` : person.name;

export default function PeoplePickerPage() {
    const [everyone, setEveryone] = useState(false);
    const [fail, setFail] = useState(false);
    const [lead, setLead] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | undefined>(undefined);
    const [done, setDone] = useState("");

    const people = everyone ? [...team, ...others] : team;

    async function assign() {
        if (!lead || busy) return;
        setBusy(true);
        setError(undefined);
        setDone("");
        const person = people.find((p) => p.id === lead)!;
        // A stand-in for the app's request; the app decides who is eligible and who may assign.
        await new Promise((resolve) => setTimeout(resolve, 300));
        setBusy(false);
        if (fail) {
            setError(`${personText(person)} could not be made the lead. Try again.`);
            return;
        }
        setDone(`${personText(person)} is now the lead.`);
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>A people picker</h1>
            <p>
                Choose the lead for a roadmap. A short team is a native select; the whole
                organisation is a combobox you can type in. Two people called Sam Jones are told
                apart by their place and role. If assigning fails, your choice stays and the error
                says what happened.
            </p>
            <p>
                <label>
                    <input
                        type="checkbox"
                        checked={everyone}
                        onChange={(event) => setEveryone(event.currentTarget.checked)}
                    />{" "}
                    Show everyone in the organisation
                </label>
            </p>
            <p>
                <label>
                    <input
                        type="checkbox"
                        checked={fail}
                        onChange={(event) => setFail(event.currentTarget.checked)}
                    />{" "}
                    Make the next assignment fail
                </label>
            </p>

            <PeoplePicker
                people={people}
                value={lead}
                onChange={setLead}
                label="Roadmap lead"
                description="The person who answers questions about this roadmap."
                error={error}
                errorPrefix="Error:"
                chooseText="Choose a person"
                optionLabel={personText}
                resultsLabel={(n) => (n === 1 ? "1 person matches" : `${n} people match`)}
                noResultsLabel="Nobody matches"
            />
            {/* Busy: aria-disabled, not the native disabled, so focus stays on the button. */}
            <Button
                aria-disabled={busy || undefined}
                aria-busy={busy || undefined}
                onClick={assign}
            >
                Assign lead
            </Button>
            <p
                className="people-picker-outcome"
                role="status"
            >
                {busy ? "Assigning…" : (error ?? done)}
            </p>
            <p
                className="people-picker-value"
                data-value={lead}
            >
                Chosen id: <code>{lead || "none"}</code>
            </p>
        </main>
    );
}
