<!-- The examples in Field.svelte's header comment, verbatim; field-examples.browser.ts renders them. -->
<script lang="ts">
    import Field from "../components/Field/Field.svelte";
</script>

<!-- Field with description -->
<Field
    label="Name"
    description="Enter your full name"
>
    {#snippet children(f)}
        <input
            id={f.id}
            name="name"
            autocomplete="name"
            aria-describedby={f.describedBy}
        />
    {/snippet}
</Field>

<!-- Required field with error -->
<Field
    label="Email"
    required
    requiredText="(required)"
    errorPrefix="Error:"
    error="Enter an email address"
>
    {#snippet children(f)}
        <input
            id={f.id}
            type="email"
            name="email"
            required
            aria-describedby={f.describedBy}
            aria-invalid={f.invalid || undefined}
        />
    {/snippet}
</Field>

<!-- A group of radios: the label is the legend, and the fieldset carries the description -->
<Field
    as="fieldset"
    label="Contact by"
    description="Choose one"
>
    <label
        ><input
            type="radio"
            name="contact"
            value="email"
        /> Email</label
    >
    <label
        ><input
            type="radio"
            name="contact"
            value="phone"
        /> Phone</label
    >
</Field>
