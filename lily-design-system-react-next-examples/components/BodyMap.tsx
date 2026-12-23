// BodyMap: marking regions of the body on a consumer-supplied drawing (spec/healthcare-ui item 11). A fieldset named by
// its legend; the drawing is aria-hidden; every region is a real checkbox in a list, which submits with the form, and a
// click on a shape marked data-region toggles it. Props: BodyMap.md.
import React, { useEffect, useRef, useState } from "react";
import { clickedRegion, markRegions, toggleRegion, restoreRegions } from "./body-map-selection";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

export interface BodyMapRegion {
    id: string;
    label: string;
}

export interface BodyMapProps {
    className?: string;
    /** The question, rendered as the legend. */
    label: string;
    regions: BodyMapRegion[];
    /** Controlled chosen region ids. */
    selected?: string[];
    /** Uncontrolled starting choice. */
    defaultSelected?: string[];
    onChange?: (selected: string[]) => void;
    /** The checkboxes' form name. */
    name?: string;
    /** The form id for the group and each checkbox. */
    form?: string;
    /** The drawing; mark each clickable shape with data-region. */
    children?: React.ReactNode;
    [key: string]: unknown;
}

export default function BodyMap({
    className = "",
    label,
    regions,
    selected,
    defaultSelected = [],
    onChange,
    name,
    form,
    children,
    ...restProps
}: BodyMapProps) {
    warnMissingName("BodyMap", label, restProps["aria-labelledby"]);
    const [initial] = useState(() => [...defaultSelected]);
    const [inner, setInner] = useState(initial);
    const current = selected ?? inner;
    const figure = useRef<HTMLDivElement>(null);

    const root = useRef<HTMLFieldSetElement>(null);
    const takeReset = useFormReset(
        root,
        () => {
            setInner(initial);
            restoreRegions(root.current, selected ?? initial);
        },
        form,
    );

    function toggle(id: string) {
        const reset = takeReset();
        const next = toggleRegion(reset ? (selected ?? initial) : current, id);
        if (reset) restoreRegions(root.current, selected ?? next);
        setInner(next);
        onChange?.(next);
    }

    useEffect(() => {
        if (figure.current) return markRegions(figure.current, current);
    }, [current, children]);

    return (
        <fieldset
            ref={root}
            form={form}
            className={`body-map ${className}`}
            {...restProps}
        >
            <legend className="body-map-legend">{label}</legend>
            {children ? (
                <div
                    ref={figure}
                    className="body-map-figure"
                    aria-hidden="true"
                    onClick={(event) => {
                        const id = clickedRegion(event, regions);
                        if (id) toggle(id);
                    }}
                >
                    {children}
                </div>
            ) : null}
            <ul className="body-map-regions">
                {regions.map((region) => (
                    <li key={region.id}>
                        <label className="body-map-region">
                            <input
                                type="checkbox"
                                name={name}
                                form={form}
                                value={region.id}
                                checked={current.includes(region.id)}
                                onChange={() => toggle(region.id)}
                            />{" "}
                            {region.label}
                        </label>
                    </li>
                ))}
            </ul>
        </fieldset>
    );
}
