import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, test, vi } from "vitest";
import PasswordlessSignIn, { type PasswordlessSignInMessages } from "./PasswordlessSignIn.svelte";

const messages: PasswordlessSignInMessages = {
    formLabel: "Sign in",
    errorTitle: "There is a problem",
    emailLabel: "Work email",
    emailDescription: "We will email you a one-time sign-in link.",
    requiredText: "(required)",
    errorPrefix: "Error:",
    submitLabel: "Send sign-in link",
    submittingLabel: "Sending…",
    sentTitle: "Check your email",
    sentBody: (email) => `We sent a sign-in link to ${email}.`,
    retryLabel: "Use a different email",
    providersLabel: "Single sign-on",
    errorCodes: {
        oidc_denied: "Single sign-on was cancelled.",
        ended: "Your session has ended.",
    },
};

describe("PasswordlessSignIn", () => {
    test("submits trimmed email with accessible autocomplete attributes and renders OIDC providers", async () => {
        const user = userEvent.setup();
        const onsubmit = vi.fn();
        const onprovider = vi.fn();

        render(PasswordlessSignIn, {
            props: {
                messages,
                onsubmit,
                onprovider,
                providers: [
                    { id: "entra", label: "Sign in with Microsoft", href: "/auth/oidc/entra" },
                    { id: "okta", label: "Sign in with Okta" },
                ],
            },
        });

        const input = screen.getByLabelText(/Work email/) as HTMLInputElement;
        expect(input.type).toBe("email");
        expect(input.autocomplete).toBe("email");
        expect(input.getAttribute("inputmode")).toBe("email");
        expect(input.getAttribute("spellcheck")).toBe("false");

        await user.type(input, "  alex@example.org  ");
        await user.click(screen.getByRole("button", { name: "Send sign-in link" }));
        expect(onsubmit).toHaveBeenCalledWith("alex@example.org");

        expect(
            screen.getByRole("link", { name: "Sign in with Microsoft" }).getAttribute("href"),
        ).toBe("/auth/oidc/entra");
        await user.click(screen.getByRole("button", { name: "Sign in with Okta" }));
        expect(onprovider).toHaveBeenCalledWith({ id: "okta", label: "Sign in with Okta" });
    });

    test("resolves errorCode through messages.errorCodes into ErrorSummary", () => {
        render(PasswordlessSignIn, {
            props: {
                messages,
                errorCode: "oidc_denied",
                onsubmit: vi.fn(),
            },
        });

        expect(screen.getByRole("alert")).toBeTruthy();
        expect(screen.getByText("Single sign-on was cancelled.")).toBeTruthy();
    });

    test("moves focus to the error summary after every failed submit, even with the same message", async () => {
        const user = userEvent.setup();
        const view = render(PasswordlessSignIn, { props: { messages, onsubmit: vi.fn() } });
        const fail = async () => {
            await user.click(screen.getByRole("button", { name: "Send sign-in link" }));
            await view.rerender({ status: "submitting" });
            await view.rerender({ status: "idle", error: "We could not send the link." });
            await tick();
        };

        await fail();
        expect(document.activeElement?.classList.contains("error-notice")).toBe(true);
        await fail();
        expect(document.activeElement?.classList.contains("error-notice")).toBe(true);
    });

    test("takes focus back when client validation rejects the same input again", async () => {
        const user = userEvent.setup();
        render(PasswordlessSignIn, {
            props: { messages, emailError: "Enter an email address.", onsubmit: vi.fn() },
        });
        const submit = screen.getByRole("button", { name: "Send sign-in link" });

        await user.click(submit);
        await tick();
        expect(document.activeElement?.classList.contains("error-notice")).toBe(true);
    });

    test("shows confirmation status region in sent state and calls onretry", async () => {
        const user = userEvent.setup();
        const onretry = vi.fn();
        render(PasswordlessSignIn, {
            props: {
                messages,
                email: "alex@example.org",
                status: "sent",
                onsubmit: vi.fn(),
                onretry,
            },
        });

        const status = screen.getByRole("status");
        expect(status.textContent).toContain("Check your email");
        expect(status.textContent).toContain("We sent a sign-in link to alex@example.org.");

        await user.click(screen.getByRole("button", { name: "Use a different email" }));
        expect(onretry).toHaveBeenCalledOnce();
    });
});
