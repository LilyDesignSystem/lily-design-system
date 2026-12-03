// The contact form: each field has a hint, a missing or malformed answer gets an inline error linked by aria-describedby and a
// line in an error summary that takes focus, and a valid form is confirmed in a status message. Nothing is sent anywhere.
// e2e/contact-form.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilyContactForm", () => ({
        fields: [
            { id: "name", label: "Full name", hint: "Enter your full name", autocomplete: "name" },
            {
                id: "email",
                label: "Email address",
                hint: "Enter your email address",
                autocomplete: "email",
            },
            { id: "message", label: "Message", hint: "Enter your message" },
        ],
        values: { name: "", email: "", message: "", subject: "general" },
        errors: [],
        sentTo: "",
        error(id) {
            return this.errors.find((e) => e[0] === id)?.[1] ?? "";
        },
        submit() {
            const v = this.values;
            const errors = [];
            if (!v.name.trim()) errors.push(["name", "Enter your full name"]);
            if (!v.email.trim()) errors.push(["email", "Enter your email address"]);
            else if (!v.email.includes("@"))
                errors.push([
                    "email",
                    "Enter an email address in the correct format, like name@example.com",
                ]);
            if (!v.message.trim()) errors.push(["message", "Enter your message"]);
            this.errors = errors;
            if (errors.length) {
                this.$nextTick(() => document.getElementById("error-summary").focus());
                return;
            }
            this.sentTo = v.name.trim();
        },
    }));
