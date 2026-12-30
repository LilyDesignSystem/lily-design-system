<script
    lang="ts"
    module
>
    /** An OIDC / SSO sign-in provider button descriptor. */
    export type SignInProvider = {
        id: string;
        label: string;
        href?: string;
    };

    /** Consumer-supplied copy for PasswordlessSignIn (no hardcoded English strings). */
    export type PasswordlessSignInMessages = {
        /** Accessible name for the sign-in <form>. */
        formLabel: string;
        /** Heading for the error summary banner. */
        errorTitle: string;
        /** Visible label for the email field. */
        emailLabel: string;
        /** Optional description / hint for the email field. */
        emailDescription?: string;
        /** Optional required marker text passed to Field (e.g. from fieldMessages(pack)). */
        requiredText?: string;
        /** Optional visually hidden error prefix passed to Field (e.g. "Error:"). */
        errorPrefix?: string;
        /** Submit button text while idle. */
        submitLabel: string;
        /** Submit button text while busy. */
        submittingLabel?: string;
        /** Heading shown in the "sent" confirmation state. */
        sentTitle: string;
        /** Body copy shown in the "sent" confirmation state (receives the submitted email). */
        sentBody: (email: string) => string;
        /** Optional label for the button that returns from "sent" to the email form. */
        retryLabel?: string;
        /** Accessible name for the SSO providers group when providers are shown. */
        providersLabel?: string;
        /** Optional error-code to user-facing message lookup (e.g. oidc, oidc_denied, oidc_unavailable, ended, oidc_idle). */
        errorCodes?: Record<string, string>;
    };
</script>

<script lang="ts">
    // PasswordlessSignIn: headless email magic-link + optional OIDC/SSO sign-in composition.
    //
    // Composes Form, Field, EmailInput, Button, and ErrorNotice (ErrorSummary).
    // Owns no network calls, routing, or hardcoded English strings: the app handles submission,
    // sets `status` ("idle" | "submitting" | "sent"), and supplies all localized copy.
    import { tick, type Snippet } from "svelte";
    import Form from "#lib/components/Form/Form.svelte";
    import Field from "#lib/components/Field/Field.svelte";
    import EmailInput from "#lib/components/EmailInput/EmailInput.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import ErrorNotice from "./ErrorNotice.svelte";

    let {
        class: className = "",
        email = $bindable(""),
        status = "idle",
        error = undefined,
        errorCode = undefined,
        emailError = undefined,
        providers = [],
        messages,
        onsubmit,
        onprovider = undefined,
        onretry = undefined,
        extra = undefined,
        ...restProps
    }: {
        class?: string;
        /** Email address value. Bindable. */
        email?: string;
        /** Current flow state controlled by the app. */
        status?: "idle" | "submitting" | "sent";
        /** Explicit top-level error message (takes precedence over errorCode). */
        error?: string;
        /** Standard error code (e.g. "oidc_denied", "ended") looked up in messages.errorCodes. */
        errorCode?: string;
        /** Field-level validation error for the email input. */
        emailError?: string;
        /** Optional OIDC / SSO providers rendered as links or buttons. */
        providers?: readonly SignInProvider[];
        /** All localized labels and messages. */
        messages: PasswordlessSignInMessages;
        /** Called with the trimmed email on form submit. */
        onsubmit: (email: string) => void | Promise<void>;
        /** Called when a non-href provider button is clicked. */
        onprovider?: (provider: SignInProvider) => void;
        /** Called when the user activates the retry / change-email button in the "sent" state. */
        onretry?: () => void;
        /** Optional extra slot below the providers (e.g. help links). */
        extra?: Snippet;
        [key: string]: unknown;
    } = $props();

    const uid = $props.id();
    const emailInputId = `signin-email-${uid}`;

    const resolvedError = $derived(
        error ?? (errorCode ? messages.errorCodes?.[errorCode] : undefined),
    );
    const summaryErrors = $derived([
        ...(resolvedError ? [{ text: resolvedError }] : []),
        ...(emailError ? [{ text: emailError, href: `#${emailInputId}` }] : []),
    ]);

    let errorNotice: { focus: () => void } | undefined = $state();
    let sentRegion: HTMLElement | undefined = $state();

    const busy = $derived(status === "submitting");

    // Move focus to the error summary whenever a new error appears, or to the confirmation region when sent.
    // A submit ends the last attempt, so the same words after it are a new error and take focus again.
    let lastErrorKey = "";
    $effect(() => {
        if (status === "submitting") {
            lastErrorKey = "";
            return;
        }
        const key = summaryErrors.map((e) => e.text).join("\n");
        if (key && key !== lastErrorKey) {
            void tick().then(() => errorNotice?.focus());
        }
        lastErrorKey = key;
    });

    let wasSent = false;
    $effect(() => {
        if (status === "sent" && !wasSent) {
            void tick().then(() => sentRegion?.focus());
        }
        wasSent = status === "sent";
    });

    async function handleSubmit() {
        if (busy) return;
        await onsubmit(email.trim());
        // An app that rejects the input without ever "submitting" leaves the same words in place: focus them again.
        await tick();
        if (status === "idle" && summaryErrors.length) errorNotice?.focus();
    }
</script>

<div
    class={["passwordless-sign-in", className]}
    data-status={status}
    {...restProps}
>
    <ErrorNotice
        bind:this={errorNotice}
        title={messages.errorTitle}
        errors={summaryErrors}
    />

    {#if status === "sent"}
        <section
            bind:this={sentRegion}
            class="passwordless-sign-in-sent"
            role="status"
            tabindex="-1"
        >
            <h2>{messages.sentTitle}</h2>
            <p>{messages.sentBody(email.trim())}</p>
            {#if messages.retryLabel && onretry}
                <Button
                    type="button"
                    data-variant="secondary"
                    onclick={onretry}
                >
                    {messages.retryLabel}
                </Button>
            {/if}
        </section>
    {:else}
        <Form
            label={messages.formLabel}
            novalidate
            onsubmit={handleSubmit}
        >
            <Field
                inputId={emailInputId}
                label={messages.emailLabel}
                description={messages.emailDescription}
                error={emailError}
                errorPrefix={messages.errorPrefix}
                required
                requiredText={messages.requiredText}
            >
                {#snippet children(f)}
                    <EmailInput
                        id={f.id}
                        name="email"
                        bind:value={email}
                        required
                        autocomplete="email"
                        inputmode="email"
                        spellcheck={false}
                        aria-describedby={f.describedBy}
                        aria-invalid={f.invalid || undefined}
                    />
                {/snippet}
            </Field>

            <Button
                type="submit"
                disabled={busy}
                disabledFocusable
                aria-busy={busy || undefined}
            >
                {busy && messages.submittingLabel ? messages.submittingLabel : messages.submitLabel}
            </Button>
        </Form>

        {#if providers.length > 0}
            <div
                class="passwordless-sign-in-providers"
                role="group"
                aria-label={messages.providersLabel}
            >
                {#each providers as provider (provider.id)}
                    {#if provider.href}
                        <a
                            class="button"
                            data-variant="secondary"
                            href={provider.href}
                        >
                            {provider.label}
                        </a>
                    {:else}
                        <Button
                            type="button"
                            data-variant="secondary"
                            onclick={() => onprovider?.(provider)}
                        >
                            {provider.label}
                        </Button>
                    {/if}
                {/each}
            </div>
        {/if}
    {/if}

    {@render extra?.()}
</div>
