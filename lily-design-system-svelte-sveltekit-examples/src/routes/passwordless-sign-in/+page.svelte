<script lang="ts">
    // Passwordless sign-in (the PasswordlessSignIn composition): an email address, a one-time link, and single
    // sign-on. The page owns the submission; here the first send fails, as a lost connection would.
    // e2e/passwordless-sign-in.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import PasswordlessSignIn from "#lib/compositions/PasswordlessSignIn.svelte";

    let email = $state("");
    let status = $state<"idle" | "submitting" | "sent">("idle");
    let error = $state<string | undefined>();
    let emailError = $state<string | undefined>();
    let failures = $state(2);

    async function send(address: string) {
        emailError = /^[^@\s]+@[^@\s]+$/.test(address) ? undefined : "Enter an email address";
        if (emailError) return;
        status = "submitting";
        await new Promise((resolve) => setTimeout(resolve, 300));
        if (failures > 0) {
            failures -= 1;
            error = "We could not send the link. Try again.";
            status = "idle";
            return;
        }
        error = undefined;
        status = "sent";
    }
</script>

<svelte:head>
    <title>Sign in without a password — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Sign in without a password</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>The first two sends fail, so you can see that each failure is announced and takes focus.</p>
    <PasswordlessSignIn
        bind:email
        {status}
        {error}
        {emailError}
        providers={[{ id: "organisation", label: "Sign in with your organisation", href: "#sso" }]}
        messages={{
            formLabel: "Sign in",
            errorTitle: "There is a problem",
            emailLabel: "Work email",
            emailDescription: "We will email you a one-time sign-in link.",
            requiredText: "(required)",
            errorPrefix: "Error:",
            submitLabel: "Send sign-in link",
            submittingLabel: "Sending…",
            sentTitle: "Check your email",
            sentBody: (address) => `We sent a sign-in link to ${address}.`,
            retryLabel: "Use a different email",
            providersLabel: "Single sign-on",
        }}
        onsubmit={send}
        onretry={() => (status = "idle")}
    />
</main>
