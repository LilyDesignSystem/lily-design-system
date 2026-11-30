// The filter builder page (tasks.md P48-T12): the HTML filter element with English labels, as an adopter would pass
// them. The labels with a number are functions, so they are set here rather than as attributes.
import "/assets/js/filter.js";

const filter = document.getElementById("appointments-filter");

filter.fields = [
    { id: "patient", label: "Patient", type: "text" },
    {
        id: "clinic",
        label: "Clinic",
        type: "select",
        options: [
            { id: "cardiology", label: "Cardiology" },
            { id: "dermatology", label: "Dermatology" },
            { id: "physiotherapy", label: "Physiotherapy" },
        ],
    },
    { id: "date", label: "Date", type: "date" },
    { id: "minutes", label: "Length in minutes", type: "number" },
];

filter.labels = {
    rule: (n) => `Condition ${n}`,
    group: (depth) => `Group, level ${depth}`,
    field: "Field",
    operator: "Operator",
    operatorName: (operator, field) =>
        (field.type === "date"
            ? { gt: "is after", gte: "is on or after", lt: "is before", lte: "is on or before" }[
                  operator
              ]
            : undefined) ??
        {
            contains: "contains",
            "not-contains": "does not contain",
            equals: "is",
            "not-equals": "is not",
            "starts-with": "starts with",
            "ends-with": "ends with",
            gt: "is more than",
            gte: "is at least",
            lt: "is less than",
            lte: "is at most",
            between: "is between",
            "not-between": "is not between",
            in: "is one of",
            "not-in": "is none of",
            "is-empty": "is empty",
            "is-not-empty": "is not empty",
            "is-true": "is true",
            "is-false": "is false",
        }[operator] ??
        operator,
    value: "Value",
    valueFrom: "From",
    valueTo: "To",
    combinator: "Match",
    and: "All of these",
    or: "Any of these",
    not: "Not",
    addRule: "Add condition",
    addGroup: "Add group",
    removeRule: (n) => `Remove condition ${n}`,
    removeGroup: (depth) => `Remove group, level ${depth}`,
    choose: "Choose",
    empty: "No conditions yet",
    output: "Filter as SQL",
    ruleAdded: (n) => `Condition ${n} added`,
    ruleRemoved: (n) => `Condition ${n} removed`,
    groupAdded: (depth) => `Group, level ${depth}, added`,
    groupRemoved: (depth) => `Group, level ${depth}, removed`,
    summary: (count) => `Conditions: ${count}`,
    clearAll: "Remove all conditions",
    allRemoved: "All conditions removed",
    undoClearAll: "Undo",
    allRestored: "Conditions restored",
};

filter.value = {
    type: "group",
    id: "root",
    combinator: "and",
    children: [
        { type: "rule", id: "r1", field: "clinic", operator: "equals", value: "cardiology" },
        {
            type: "group",
            id: "g1",
            combinator: "or",
            children: [
                { type: "rule", id: "r2", field: "minutes", operator: "gte", value: 30 },
                { type: "rule", id: "r3", field: "patient", operator: "starts-with", value: "Ann" },
            ],
        },
    ],
};
