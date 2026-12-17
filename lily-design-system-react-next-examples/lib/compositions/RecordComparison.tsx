"use client";

// RecordComparison: a composition, not a catalog component (tasks.md P96-T18, ported from the SvelteKit examples in
// P96-T42). One Diff per field, each holding two labelled values, and an optional choice between them.
//
// - Each side is a <dl>: its source (dt) then its value (dd), so when a narrow container stacks the sides (CSS only,
//   nothing re-renders) each value still sits under the name of its source, and the reading order is label, value,
//   label, value.
// - The field's name is a visible heading that names its Diff group. With choose, each side's radio is named by its
//   source and the field ("Your version Title", from aria-labelledby, so no words are joined here) and described by
//   its value, so a choice made from the forms list is still an informed one.
// - The two radios of a field share a name: Tab reaches the field, the arrow keys choose (native radio behaviour).
// - The choices are the caller's (choices, keyed by field id). Resizing changes only CSS, so a choice, and focus,
//   survive it.
// - An empty value shows the caller's emptyText, never a blank or a dash. A value's lang is kept (Welsh text read in
//   Welsh). items render as a list, for structured content.
// - Roadmaps-side, not here: version checks, merge rules and what happens after another person's write.

import { createElement, useId } from "react";
import Diff from "@lily/Diff";
import "@/assets/css/review-and-lists.css";

/** One side's value: plain text (with its language), a list of parts for structured content, or nothing. */
export type ComparedValue = { text?: string; lang?: string; items?: string[] };
/** One field: an id the caller stores choices under, its visible name, and the value from each source. */
export type ComparedField = { id: string; name: string; values: [ComparedValue, ComparedValue] };
/** Where a value came from, such as "Your version" and "Published version". */
export type ComparedSource = { id: string; label: string };

const isEmpty = (value: ComparedValue) => !value.items?.length && !value.text;

export default function RecordComparison({
    fields,
    sources,
    choices = {},
    onChoicesChange,
    choose = false,
    emptyText,
    headingLevel = 3,
}: {
    fields: ComparedField[];
    /** The two sources, in reading order. */
    sources: [ComparedSource, ComparedSource];
    /** The chosen source id for each field id. */
    choices?: Record<string, string>;
    onChoicesChange?: (choices: Record<string, string>) => void;
    /** Offer a choice between the two values of each field. */
    choose?: boolean;
    /** Shown in place of an empty value. */
    emptyText: string;
    /** The level of each field's heading. */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
}) {
    const uid = useId();
    const id = (...parts: (string | number)[]) => ["record-comparison", uid, ...parts].join("-");

    return (
        <div
            className="record-comparison"
            data-choose={choose ? "" : undefined}
        >
            {fields.map((field) => {
                const nameId = id(field.id, "name");
                return (
                    <div
                        key={field.id}
                        className="record-comparison-field"
                        data-field={field.id}
                        data-chosen={choices[field.id]}
                    >
                        {createElement(
                            `h${headingLevel}`,
                            { id: nameId, className: "record-comparison-field-name" },
                            field.name,
                        )}
                        <Diff
                            label={field.name}
                            aria-labelledby={nameId}
                        >
                            {sources.map((source, index) => {
                                const value = field.values[index];
                                const labelId = id(field.id, source.id, "label");
                                const valueId = id(field.id, source.id, "value");
                                const empty = isEmpty(value);
                                return (
                                    <dl
                                        key={source.id}
                                        className="diff-side"
                                        data-source={source.id}
                                    >
                                        <dt className="diff-side-label">
                                            {choose ? (
                                                <label>
                                                    <input
                                                        type="radio"
                                                        name={id(field.id)}
                                                        value={source.id}
                                                        checked={choices[field.id] === source.id}
                                                        aria-labelledby={`${labelId} ${nameId}`}
                                                        aria-describedby={valueId}
                                                        onChange={() =>
                                                            onChoicesChange?.({
                                                                ...choices,
                                                                [field.id]: source.id,
                                                            })
                                                        }
                                                    />
                                                    <span id={labelId}>{source.label}</span>
                                                </label>
                                            ) : (
                                                <span id={labelId}>{source.label}</span>
                                            )}
                                        </dt>
                                        <dd
                                            className="diff-side-value"
                                            id={valueId}
                                            lang={empty ? undefined : value.lang}
                                            data-empty={empty ? "" : undefined}
                                        >
                                            {empty ? (
                                                <i>{emptyText}</i>
                                            ) : value.items?.length ? (
                                                <ul>
                                                    {value.items.map((item, i) => (
                                                        <li key={i}>{item}</li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                value.text
                                            )}
                                        </dd>
                                    </dl>
                                );
                            })}
                        </Diff>
                    </div>
                );
            })}
        </div>
    );
}
