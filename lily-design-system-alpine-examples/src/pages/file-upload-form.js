// The file upload form: chosen files are listed with their sizes and can be removed before sending; the (simulated) upload shows a
// progress bar and ends in an alert naming how many files went. Nothing leaves the page. e2e/file-upload-form.spec.ts checks it.

const SIZE = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });

export default (Alpine) =>
    Alpine.data("lilyFileUploadForm", () => ({
        files: [],
        uploading: false,
        done: false,
        progress: 0,
        size(bytes) {
            if (bytes < 1024) return `${bytes} B`;
            if (bytes < 1024 * 1024) return `${SIZE.format(bytes / 1024)} KB`;
            return `${SIZE.format(bytes / (1024 * 1024))} MB`;
        },
        uploadedWords() {
            return this.files.length === 1
                ? "1 file uploaded."
                : `${this.files.length} files uploaded.`;
        },
        add(input) {
            this.files.push(...Array.from(input.files, (f) => ({ name: f.name, size: f.size })));
            input.value = "";
        },
        upload() {
            if (this.files.length === 0 || this.uploading || this.done) return;
            this.uploading = true;
            this.progress = 0;
            const timer = setInterval(() => {
                this.progress += 10;
                if (this.progress < 100) return;
                clearInterval(timer);
                this.uploading = false;
                this.done = true;
            }, 300);
        },
    }));
