import { createServer } from "node:net";
import { describe, expect, test } from "vitest";
import { E2E_HOST, e2ePort, e2eURL, e2eWorkers } from "./e2e-port";

describe("e2ePort", () => {
    test("picks a free port and hands it down in LILY_E2E_PORT", async () => {
        const env: NodeJS.ProcessEnv = {};
        const port = e2ePort(env);
        expect(env.LILY_E2E_PORT).toBe(String(port));
        // Free: this process can bind it.
        await new Promise<void>((resolve, reject) => {
            const s = createServer().once("error", reject);
            s.listen(port, E2E_HOST, () => s.close(() => resolve()));
        });
    });

    test("a later call (a worker) gets the same port", () => {
        const env: NodeJS.ProcessEnv = {};
        expect(e2ePort(env)).toBe(e2ePort(env));
    });

    test("uses LILY_E2E_PORT when it is set", () => {
        expect(e2ePort({ LILY_E2E_PORT: "4173" })).toBe(4173);
    });

    test("refuses a LILY_E2E_PORT that is not a port", () => {
        for (const bad of ["abc", "0", "70000", "41.5"]) {
            expect(() => e2ePort({ LILY_E2E_PORT: bad })).toThrow(/LILY_E2E_PORT/);
        }
    });

    test("e2eURL names 127.0.0.1, not localhost, so every browser reaches the same server", () => {
        expect(e2eURL(5000)).toBe("http://127.0.0.1:5000");
    });

    test("e2eWorkers respects LILY_CI_WORKERS and validates positive integers", () => {
        expect(e2eWorkers({ LILY_CI_WORKERS: "6" }, 16, 0)).toBe(6);
        for (const bad of ["0", "-2", "1.5", "abc"]) {
            expect(() => e2eWorkers({ LILY_CI_WORKERS: bad }, 16, 0)).toThrow(/LILY_CI_WORKERS/);
        }
    });

    test("e2eWorkers leaves CI unbounded and caps local workers with load backoff", () => {
        expect(e2eWorkers({ CI: "true" }, 16, 0)).toBeUndefined();
        expect(e2eWorkers({ LILY_CI_WORKERS: "" }, 16, 2)).toBe(4);
        expect(e2eWorkers({}, 4, 0)).toBe(2);
        expect(e2eWorkers({}, 16, 10)).toBe(2);
        expect(e2eWorkers({}, 4, 3)).toBe(1);
        expect(typeof e2eWorkers({})).toBe("number");
    });
});
