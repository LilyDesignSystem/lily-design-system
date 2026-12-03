// Rating and feedback, as an Alpine component: three ratings as native radio groups and a comment box. Every answer is optional;
// the thank-you shows the product rating as stars with its value in words. Nothing is sent. e2e/rating-and-feedback.spec.ts
// checks it.

export default (Alpine) =>
    Alpine.data("lilyRatingAndFeedback", () => ({
        answers: { stars: "", satisfaction: "", nps: "", comments: "" },
        sent: false,
        starsLabel() {
            const n = Number(this.answers.stars);
            return n ? `Your rating: ${n} of 5 stars` : "Not rated";
        },
        starsShown() {
            const n = Number(this.answers.stars);
            return "★".repeat(n) + "☆".repeat(5 - n);
        },
    }));
