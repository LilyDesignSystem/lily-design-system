"use client";

// Inline creation (tasks.md P96-T16, ported from the SvelteKit reference in P96-T42). The InlineCreateForm composition:
// Button + InlineEditForm (closeOnSubmit={false}) + TextInput + Dialog.
//
// - Type a title and Add: a fresh draft starts in the same field, focus kept there.
// - Type a title, open "Add more details" and cancel: the title and focus come back to the inline field.
// - This page validates (a title is needed, and is at most 80 characters) and decides when to clear the draft.
// The same flow adds an item to a roadmap and a person to a directory. e2e/inline-create.spec.ts checks it.

import { useState, type FormEvent } from "react";
import BackLink from "@lily/BackLink";
import Button from "@lily/Button";
import TextInput from "@lily/TextInput";
import InlineCreateForm from "@/lib/compositions/InlineCreateForm";

const MAX = 80;
function problem(title: string): string | undefined {
    if (title.trim() === "") return "Enter a title";
    if (title.trim().length > MAX) return `The title must be ${MAX} characters or fewer`;
    return undefined;
}

// The full editor: its own form, starting from the draft title so far.
function Editor({
    heading,
    title,
    titleLabel,
    titleName,
    extraLabel,
    extra,
    onExtraChange,
    submitLabel,
    onAdd,
    done,
}: {
    heading: string;
    title: string;
    titleLabel: string;
    titleName: string;
    extraLabel: string;
    extra: string;
    onExtraChange: (value: string) => void;
    submitLabel: string;
    onAdd: (title: string) => boolean;
    done: (added: boolean) => void;
}) {
    const [draft, setDraft] = useState(title);
    const titleId = `inline-create-editor-${titleName}`;
    const extraId = `inline-create-editor-${titleName}-extra`;
    function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (onAdd(String(data.get(titleName)))) done(true);
    }
    return (
        <>
            <h2>{heading}</h2>
            <form onSubmit={onSubmit}>
                <label htmlFor={titleId}>{titleLabel}</label>
                <TextInput
                    id={titleId}
                    name={titleName}
                    value={draft}
                    onChange={setDraft}
                />
                <label htmlFor={extraId}>{extraLabel}</label>
                <TextInput
                    id={extraId}
                    value={extra}
                    onChange={onExtraChange}
                />
                <Button type="submit">{submitLabel}</Button>
                <Button
                    type="button"
                    onClick={() => done(false)}
                >
                    Cancel
                </Button>
            </form>
        </>
    );
}

export default function InlineCreate() {
    // A roadmap item: an addition stays pending until it is published.
    const [items, setItems] = useState<string[]>(["Electronic prescriptions"]);
    const [itemTitle, setItemTitle] = useState("");
    const [itemError, setItemError] = useState<string | undefined>();
    const [itemSaid, setItemSaid] = useState("");
    const [itemDetail, setItemDetail] = useState("");

    function addItem(title: string, detail = "") {
        const error = problem(title);
        setItemError(error);
        if (error) return false;
        const tidied = title.trim().replace(/\s+/g, " ");
        setItems((list) => [...list, tidied]);
        setItemTitle("");
        setItemDetail("");
        setItemSaid(
            detail
                ? `Added ${tidied}, with details. Pending until published.`
                : `Added ${tidied}. Pending until published.`,
        );
        return true;
    }

    // A directory entry: the same flow, other words.
    const [people, setPeople] = useState<string[]>(["Sam Okoro"]);
    const [personName, setPersonName] = useState("");
    const [personError, setPersonError] = useState<string | undefined>();
    const [personSaid, setPersonSaid] = useState("");
    const [personRole, setPersonRole] = useState("");

    function addPerson(name: string) {
        const error = name.trim() === "" ? "Enter a name" : undefined;
        setPersonError(error);
        if (error) return false;
        setPeople((list) => [...list, name.trim()]);
        setPersonName("");
        setPersonRole("");
        setPersonSaid(`Added ${name.trim()} to the directory.`);
        return true;
    }

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>Inline creation</h1>
            <p>
                Add an item by its title in place, or open the full editor for more details.
                Cancelling the full editor brings you back to the title you typed.
            </p>

            <section aria-labelledby="inline-create-items">
                <h2 id="inline-create-items">Roadmap items</h2>
                <ul className="inline-create-list">
                    {items.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                </ul>
                <InlineCreateForm
                    title={itemTitle}
                    onTitleChange={setItemTitle}
                    openLabel="Add an item"
                    formLabel="Add an item"
                    fieldLabel="Item title"
                    addLabel="Add"
                    moreLabel="Add more details"
                    cancelLabel="Cancel"
                    editorLabel="New roadmap item"
                    error={itemError}
                    onAdd={(title) => addItem(title)}
                    onCancel={() => {
                        setItemTitle("");
                        setItemError(undefined);
                    }}
                    editor={(title, done) => (
                        <Editor
                            heading="New roadmap item"
                            title={title}
                            titleLabel="Title"
                            titleName="title"
                            extraLabel="Details"
                            extra={itemDetail}
                            onExtraChange={setItemDetail}
                            submitLabel="Add item"
                            onAdd={(value) => addItem(value, itemDetail)}
                            done={done}
                        />
                    )}
                />
                <p
                    className="inline-create-status"
                    role="status"
                >
                    {itemSaid}
                </p>
            </section>

            <section aria-labelledby="inline-create-people">
                <h2 id="inline-create-people">Directory</h2>
                <ul className="inline-create-list">
                    {people.map((person, index) => (
                        <li key={index}>{person}</li>
                    ))}
                </ul>
                <InlineCreateForm
                    title={personName}
                    onTitleChange={setPersonName}
                    openLabel="Add a person"
                    formLabel="Add a person"
                    fieldLabel="Name"
                    addLabel="Add"
                    moreLabel="Add role and contact"
                    cancelLabel="Cancel"
                    editorLabel="New directory entry"
                    error={personError}
                    onAdd={(name) => addPerson(name)}
                    onCancel={() => {
                        setPersonName("");
                        setPersonError(undefined);
                    }}
                    editor={(name, done) => (
                        <Editor
                            heading="New directory entry"
                            title={name}
                            titleLabel="Name"
                            titleName="name"
                            extraLabel="Role"
                            extra={personRole}
                            onExtraChange={setPersonRole}
                            submitLabel="Add person"
                            onAdd={addPerson}
                            done={done}
                        />
                    )}
                />
                <p
                    className="inline-create-status"
                    role="status"
                >
                    {personSaid}
                </p>
            </section>
        </main>
    );
}
