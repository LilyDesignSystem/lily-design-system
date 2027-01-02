// BodyMap: marking regions of the body on a consumer-supplied drawing (spec/healthcare-ui item 11). A fieldset named by
// its legend; the drawing is aria-hidden; every region is a real checkbox in a list, which submits with the form, and a
// click on a shape marked data-region toggles it. Props: BodyMap.md.
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit, untrack } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { clickedRegion, markRegions, toggleRegion, restoreRegions } from "./body-map-selection";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

export interface BodyMapRegion {
    id: string;
    label: string;
}

export interface BodyMapProps {
    class?: string;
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
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function BodyMap(props: BodyMapProps) {
    const p = withDefaults({ class: "" as const, defaultSelected: [] }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "regions",
        "selected",
        "defaultSelected",
        "onChange",
        "name",
        "children",
    );
    warnMissingName("BodyMap", p.label, p["aria-labelledby"]);
    const initial = untrack(() => [...p.defaultSelected]);
    const [inner, setInner] = createSignal<string[]>(initial);
    const current = () => p.selected ?? inner();
    let root: HTMLFieldSetElement | undefined;
    const [figure, setFigure] = createSignal<HTMLDivElement>();
    const takeReset = useFormReset(
        () => root,
        () => {
            setInner(initial);
            restoreRegions(root, p.selected ?? initial);
        },
        () => p.form,
    );

    function toggle(id: string) {
        const reset = takeReset();
        const next = toggleRegion(reset ? (p.selected ?? initial) : current(), id);
        setInner(next);
        if (reset || p.selected) restoreRegions(root, p.selected ?? next);
        p.onChange?.(next);
    }

    createEffect(
        followed(() => [figure(), current()] as const),
        ([drawing, chosen]) => {
            if (drawing) return markRegions(drawing, chosen);
        },
    );

    return (
        <fieldset
            ref={(element) => {
                root = element;
            }}
            class={`body-map ${p.class}`}
            {...restProps}
        >
            <legend class="body-map-legend">{p.label}</legend>
            {p.children ? (
                <div
                    ref={(el) => {
                        setFigure(el);
                    }}
                    class="body-map-figure"
                    aria-hidden="true"
                    onClick={(event) => {
                        const id = clickedRegion(event, p.regions);
                        if (id) toggle(id);
                    }}
                >
                    {p.children}
                </div>
            ) : null}
            <ul class="body-map-regions">
                {p.regions.map((region) => (
                    <li>
                        <label class="body-map-region">
                            <input
                                type="checkbox"
                                name={p.name}
                                form={p.form}
                                value={region.id}
                                checked={current().includes(region.id)}
                                defaultChecked={initial.includes(region.id)}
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
