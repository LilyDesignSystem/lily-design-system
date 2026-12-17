"use client";

// PeoplePicker: a composition, not a catalog component (tasks.md P96-T17, ported from the SvelteKit examples in
// P96-T42). Field + Select for a short list, Field + Combobox for a long one.
//
// - The value is the person's opaque id, never the name, so two people with one name are two values.
// - Each choice is named by the caller's optionLabel(person), which carries the distinguishing text, so a screen
//   reader hears "Sam Jones, Cardiff" and "Sam Jones, Swansea", not "Sam Jones" twice.
// - The error is the caller's: a failed assignment leaves the value as it was and the caller passes the message,
//   which Field hands over (its function child's describedBy and invalid) to link to the control.
// - Eligibility, confirmation, permissions and what happens when people remove themselves stay with the app.

import { useEffect, useId, useState } from "react";
import Field from "@lily/Field";
import Select from "@lily/Select";
import Combobox from "@lily/Combobox";

/** One person: an opaque id the caller stores, the name, and optional text that tells two people apart. */
export type Person = { id: string; name: string; detail?: string };

export default function PeoplePicker({
    people,
    value,
    onChange,
    label,
    description,
    error,
    errorPrefix,
    chooseText,
    optionLabel,
    longFrom = 12,
    resultsLabel,
    noResultsLabel,
    name,
}: {
    people: Person[];
    /** The chosen person's id, or "" for nobody. */
    value: string;
    onChange: (id: string) => void;
    /** The field's visible label. */
    label: string;
    /** Hint text under the label. */
    description?: string;
    /** The caller's error message, such as a failed assignment. */
    error?: string;
    /** Words read before the error, such as "Error:". */
    errorPrefix?: string;
    /** The select's first, empty choice ("Choose a person"). */
    chooseText: string;
    /** The words for one person, with the text that tells them apart, in the caller's language and punctuation. */
    optionLabel: (person: Person) => string;
    /** From this many people the field is a combobox to type in; a shorter list is a native select. */
    longFrom?: number;
    /** The combobox's match count in the caller's words. */
    resultsLabel?: (count: number) => string;
    /** The combobox's words when nobody matches. */
    noResultsLabel?: string;
    /** A form field name for the id (a hidden input in the combobox). */
    name?: string;
}) {
    const inputId = `people-picker-${useId()}`;
    const long = people.length >= longFrom;
    const chosen = people.find((person) => person.id === value);

    // The combobox's text: the chosen person's words, or what is being typed.
    const [text, setText] = useState(chosen ? optionLabel(chosen) : "");
    const [open, setOpen] = useState(false);
    const chosenText = chosen ? optionLabel(chosen) : undefined;
    useEffect(() => {
        // Follow a value set from outside (or a switch from the select), but not the caller's own typing.
        if (chosenText !== undefined && !open) setText(chosenText);
    }, [chosenText, open, long]);

    const typed = text.trim().toLocaleLowerCase();
    const shown =
        typed && !(chosen && text === chosenText)
            ? people.filter((person) => optionLabel(person).toLocaleLowerCase().includes(typed))
            : people;

    function type(next: string) {
        setText(next);
        // Typing over a chosen person's words means they are no longer the choice.
        if (chosen && next !== chosenText) onChange("");
    }

    function choose(id: string) {
        onChange(id);
        const person = people.find((p) => p.id === id);
        // The combobox writes the option's data-value (the id) into the field; show the person's words instead.
        if (person) setText(optionLabel(person));
    }

    return (
        <Field
            label={label}
            description={description}
            error={error}
            errorPrefix={errorPrefix}
            inputId={inputId}
            className="people-picker"
            data-mode={long ? "combobox" : "select"}
        >
            {(f) =>
                long ? (
                    <>
                        <Combobox
                            label={label}
                            inputId={f.id}
                            value={text}
                            open={open}
                            onOpenChange={setOpen}
                            onChange={type}
                            onSelect={choose}
                            describedBy={f.describedBy}
                            invalid={f.invalid}
                            resultCount={shown.length}
                            resultsLabel={resultsLabel}
                            noResultsLabel={noResultsLabel}
                        >
                            {shown.map((person) => (
                                <div
                                    key={person.id}
                                    role="option"
                                    data-value={person.id}
                                    aria-selected={person.id === value}
                                >
                                    {optionLabel(person)}
                                </div>
                            ))}
                        </Combobox>
                        {name && (
                            <input
                                type="hidden"
                                name={name}
                                value={value}
                            />
                        )}
                    </>
                ) : (
                    <Select
                        id={f.id}
                        label={label}
                        value={value}
                        onChange={onChange}
                        name={name}
                        aria-describedby={f.describedBy}
                        aria-invalid={f.invalid || undefined}
                    >
                        <option value="">{chooseText}</option>
                        {people.map((person) => (
                            <option
                                key={person.id}
                                value={person.id}
                            >
                                {optionLabel(person)}
                            </option>
                        ))}
                    </Select>
                )
            }
        </Field>
    );
}
