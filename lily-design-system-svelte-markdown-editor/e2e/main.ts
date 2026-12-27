import { mount } from "svelte";
import MarkdownEditor from "../MarkdownEditor.svelte";

const messages = {
    heading: "Heading",
    bold: "Bold",
    italic: "Italic",
    strikethrough: "Strikethrough",
    code: "Code",
    link: "Link",
    quote: "Quote",
    bulletList: "Bulleted list",
    numberedList: "Numbered list",
};

mount(MarkdownEditor, {
    target: document.getElementById("app")!,
    props: {
        label: "Message",
        toolbarLabel: "Formatting",
        messages,
        value: "hello world",
        name: "body",
    },
});
