// Task management, as an Alpine component: a task list whose progress, counts and priority overview are all counted from one list,
// an add form (Enter adds), a filter for completed tasks, and a status message for each change. A done task carries data-done for
// the theme to style; the page sets no inline style. e2e/task-management.spec.ts checks it.

export default (Alpine) =>
    Alpine.data("lilyTaskManagement", () => ({
        tasks: [
            { id: 1, title: "Set up project repository", done: true, priority: "high" },
            { id: 2, title: "Draft API specification", done: true, priority: "high" },
            { id: 3, title: "Design database schema", done: false, priority: "medium" },
            { id: 4, title: "Write integration tests", done: false, priority: "medium" },
            { id: 5, title: "Prepare deployment scripts", done: false, priority: "low" },
        ],
        nextId: 6,
        title: "",
        priority: "medium",
        showCompleted: true,
        message: "",
        words: { high: "High", medium: "Medium", low: "Low" },
        badge: { high: "error", medium: "warning", low: "info" },
        done() {
            return this.tasks.filter((t) => t.done).length;
        },
        percent() {
            return this.tasks.length ? Math.round((this.done() / this.tasks.length) * 100) : 0;
        },
        visible() {
            return this.showCompleted ? this.tasks : this.tasks.filter((t) => !t.done);
        },
        add() {
            const title = this.title.trim();
            if (!title) {
                this.message = "Enter a task to add.";
                return;
            }
            this.tasks.push({ id: this.nextId++, title, done: false, priority: this.priority });
            this.title = "";
            this.message = `Added ${title}.`;
        },
    }));
