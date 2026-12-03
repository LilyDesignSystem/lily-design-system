// The dashboard: sprint progress, build status and a task table. The progress, the remaining count and the table all come from the
// one task list, so they cannot disagree. e2e/dashboard.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilyDashboard", () => ({
        tasks: [
            { title: "Design landing page", assignee: "Alice", status: "done", priority: "High" },
            {
                title: "Implement auth flow",
                assignee: "Bob",
                status: "in-progress",
                priority: "High",
            },
            {
                title: "Write unit tests",
                assignee: "Carol",
                status: "in-progress",
                priority: "Medium",
            },
            { title: "Update documentation", assignee: "Dave", status: "todo", priority: "Low" },
            { title: "Code review", assignee: "Alice", status: "todo", priority: "Medium" },
        ],
        words: { done: "Done", "in-progress": "In progress", todo: "To do" },
        badge: { done: "success", "in-progress": "warning", todo: "default" },
        total() {
            return this.tasks.length;
        },
        done() {
            return this.tasks.filter((t) => t.status === "done").length;
        },
        percent() {
            return Math.round((this.done() / this.total()) * 100);
        },
    }));
