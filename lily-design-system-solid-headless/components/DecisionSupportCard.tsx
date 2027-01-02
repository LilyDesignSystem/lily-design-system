// DecisionSupportCard: a clinical decision support card in the CDS Hooks shape (spec/healthcare-ui item 4). Not a live
// region: whether a critical card interrupts is the consumer's choice. Props and rules: DecisionSupportCard.md.

import { cardName, cardIdentity, reasonChoices } from "./decision-card";
import { afterFormReset } from "./after-form-reset";
import type { JSX } from "@solidjs/web";
import { omit, createSignal, createEffect, createMemo } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface DecisionSupportSuggestion {
    id: string;
    label: string;
    isRecommended?: boolean;
}

export interface DecisionSupportCardProps {
    class?: string;
    /** Which card this is, for example the CDS Hooks uuid with the patient's id. A new one, or without one a new summary, indicator or source, clears the chosen reason. */
    cardId?: string;
    /** The one-sentence summary; names the card. */
    summary: string;
    indicator: "info" | "warning" | "critical";
    /** The indicator in words, so urgency is never colour alone. */
    indicatorLabel: string;
    sourceLabel: string;
    sourceHref?: string;
    /** The detail. */
    children?: JSX.Element;
    suggestions?: DecisionSupportSuggestion[];
    /** Called with the chosen suggestion's id; the consumer applies it and enforces selectionBehavior. */
    onSuggestion?: (id: string) => void;
    links?: { label: string; href: string }[];
    /** The dismiss button's text; no button without it. */
    dismissLabel?: string;
    /** When given, dismissing asks for one. */
    overrideReasons?: { code: string; display: string }[];
    overrideReasonLabel?: string;
    overrideReasonPlaceholder?: string;
    onDismiss?: (reason?: string) => void;
    label?: string;
    [key: string]: unknown;
}

export default function DecisionSupportCard(props: DecisionSupportCardProps) {
    const p = withDefaults(
        {
            class: "" as const,
            suggestions: [] as NonNullable<DecisionSupportCardProps["suggestions"]>,
            links: [] as NonNullable<DecisionSupportCardProps["links"]>,
            overrideReasons: [] as NonNullable<DecisionSupportCardProps["overrideReasons"]>,
            overrideReasonPlaceholder: "" as const,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "cardId",
        "summary",
        "indicator",
        "indicatorLabel",
        "sourceLabel",
        "sourceHref",
        "children",
        "suggestions",
        "onSuggestion",
        "links",
        "dismissLabel",
        "overrideReasons",
        "overrideReasonLabel",
        "overrideReasonPlaceholder",
        "onDismiss",
        "label",
    );
    const [reason, setReason] = createSignal("");
    const [invalid, setInvalid] = createSignal(false);
    const [select, setSelect] = createSignal<HTMLSelectElement>();
    const choices = createMemo(() => reasonChoices(p.overrideReasons));
    const offered = () => choices().some((option) => option.code === reason());
    const clear = () => {
        setReason("");
        setInvalid(false);
    };
    let stop: ReturnType<typeof afterFormReset> | undefined;
    createEffect(
        // A memo, so that a new prop does not drop the listener and any reset still waiting for it.
        createMemo(() => (p.dismissLabel && p.overrideReasons.length ? select()?.form : null)),
        (form) => {
            stop = form ? afterFormReset(form, clear) : undefined;
            return stop;
        },
    );
    const identity = createMemo(() =>
        p.dismissLabel && p.overrideReasons.length
            ? cardIdentity(p.cardId, p.summary, p.indicator, p.sourceLabel)
            : null,
    );
    createEffect(identity, clear);
    // Keep a current choice through a rerender but forget removed codes.
    createEffect(
        followed(() => [choices(), reason(), select()] as const),
        ([reasons, code, field]) => {
            const kept = reasons.some((option) => option.code === code) ? code : "";
            if (kept !== code) setReason("");
            if (field) field.value = kept;
        },
    );

    function dismiss(event: Event) {
        event.preventDefault();
        const reset = stop?.takeReset();
        if (reset) setReason("");
        if (p.overrideReasons.length > 0 && (reset || !offered() || select()?.value !== reason())) {
            setInvalid(true);
            select()?.focus();
            return;
        }
        setInvalid(false);
        p.onDismiss?.(offered() ? reason() : undefined);
    }

    return (
        <div
            class={`decision-support-card ${p.class}`}
            role="group"
            aria-label={cardName(p.label, p.summary)}
            data-indicator={attr(p.indicator)}
            {...restProps}
        >
            <p class="decision-support-card-header">
                <span class="decision-support-card-indicator">{p.indicatorLabel}</span>{" "}
                <span class="decision-support-card-summary">{p.summary}</span>
            </p>
            {p.children ? <div class="decision-support-card-detail">{p.children}</div> : null}
            <p class="decision-support-card-source">
                {p.sourceHref ? <a href={p.sourceHref}>{p.sourceLabel}</a> : p.sourceLabel}
            </p>
            {p.suggestions.length > 0 ? (
                <div class="decision-support-card-suggestions">
                    {p.suggestions.map((suggestion) => (
                        <button
                            type="button"
                            class="decision-support-card-suggestion"
                            data-recommended={attr(suggestion.isRecommended ? "true" : undefined)}
                            onClick={() => p.onSuggestion?.(suggestion.id)}
                        >
                            {suggestion.label}
                        </button>
                    ))}
                </div>
            ) : null}
            {p.links.length > 0 ? (
                <ul class="decision-support-card-links">
                    {p.links.map((link) => (
                        <li>
                            <a href={link.href}>{link.label}</a>
                        </li>
                    ))}
                </ul>
            ) : null}
            {p.dismissLabel ? (
                <form
                    class="decision-support-card-override"
                    novalidate
                    onSubmit={dismiss}
                >
                    {p.overrideReasons.length > 0 ? (
                        <label class="decision-support-card-override-label">
                            {p.overrideReasonLabel}{" "}
                            <select
                                ref={(el) => {
                                    setSelect(el);
                                }}
                                class="decision-support-card-override-reason"
                                required
                                aria-invalid={attr(invalid() ? "true" : undefined)}
                                value={reason()}
                                onChange={(event) => {
                                    stop?.takeReset();
                                    setReason(event.target.value);
                                    setInvalid(false);
                                }}
                            >
                                <option value="">{p.overrideReasonPlaceholder}</option>
                                {choices().map((option) => (
                                    <option value={option.code}>{option.display}</option>
                                ))}
                            </select>
                        </label>
                    ) : null}
                    <button
                        type="submit"
                        class="decision-support-card-dismiss"
                    >
                        {p.dismissLabel}
                    </button>
                </form>
            ) : null}
        </div>
    );
}
