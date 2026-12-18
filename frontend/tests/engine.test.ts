import { it, expect, vi, afterEach } from "vitest";
import { samples, validate, canonical } from "../lib/intake";
import {
  approve,
  create,
  current,
  revise,
  run,
  seed,
  modes,
} from "../services/engine";
import { rank, consolidate } from "../services/specialists";
import { storage } from "../services/storage";
import { answer, questions } from "../services/chat";
const fresh = () => create(samples[0], "1");
const noop = () => {};
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it("rejects incomplete, unsafe and duplicate inputs", () => {
  expect(validate({}, 0)).toHaveProperty("name");
  for (const url of ["file:///etc", "x", "https://key@site.com"])
    expect(validate({ url }, 0)).toHaveProperty("url");
  expect(
    validate({ competitors: "https://A.test/,https://a.test#x" }, 2),
  ).toHaveProperty("competitors");
  expect(validate({ deadline: "2023-02-30" }, 3)).toHaveProperty("deadline");
});
it("preserves product parameters", () => {
  expect(canonical("https://A.test:443/p/?utm_source=x&id=1#z")).toBe(
    "https://a.test/p?id=1",
  );
  expect(canonical("https://a.test?id=2")).not.toBe(
    canonical("https://a.test?id=1"),
  );
});
it("uses the objective to plan and rank", async () => {
  const a = fresh(),
    b = create({ ...samples[0], primary: "Improve local SEO" }, "2");
  expect(current(a).instructions).not.toEqual(current(b).instructions);
  for (const x of [a, b]) {
    approve(x);
    await run(x, noop, 4);
  }
  expect(a.reports[0].findings[0].code).toBe("PAGE_SPEED_HOME");
  expect(b.reports[0].findings[0].code).toBe("LOCAL");
});
it("requires current approval and mandatory scope", async () => {
  const a = fresh();
  approve(a);
  revise(a, { Website: "Only" });
  approve(a);
  await run(a, noop);
  expect(a.tasks).toHaveLength(0);
  expect(current(a).version).toBe(2);
  expect(a.plans[0].approved).toBeTruthy();
});
it("runs in parallel, ignoring a second click", async () => {
  vi.useFakeTimers();
  const a = fresh();
  approve(a);
  const job = run(a, noop);
  await run(a, noop);
  expect(a.tasks.filter((t) => t.status === "Running")).toHaveLength(4);
  await vi.advanceTimersByTimeAsync(10000);
  await job;
  expect(a.reports).toHaveLength(1);
});
it.each([1, 2, 3, 4])("failure mode %i", async (i) => {
  vi.useFakeTimers();
  const a = fresh();
  approve(a);
  a.mode = modes[i];
  const job = run(a, noop);
  await vi.runAllTimersAsync();
  await job;
  expect(a.status).toBe(["", "Complete", "Partial", "Partial", "Failed"][i]);
  expect(a.tasks[2].retry).toBe(1);
  if (i === 3) expect(a.tasks[2].status).toBe("Timed Out");
  if (i === 4) expect(a.reports).toHaveLength(0);
  if (i === 2) {
    const result = a.tasks[0].results;
    const recovery = run(a, noop, 1000, true);
    await vi.runAllTimersAsync();
    await recovery;
    expect(a.tasks[0].results).toBe(result);
    expect(a.reports[1].findings).toHaveLength(5);
  }
});
it("excludes blocked advertising from evidence", async () => {
  const a = create(
    { ...samples[0], scope: samples[0].scope + "|Advertising" },
    "2",
  );
  approve(a);
  await run(a, noop, 5);
  expect(a.reports[0].coverage).toContain("Advertising • Awaiting Access");
  expect(a.tasks[4].results).toHaveLength(0);
});
it("retains sources, validates evidence and flags conflict", () => {
  const a = seed().audits[0];
  a.tasks[1].results[0].severity = 1;
  const f = consolidate(a)[0];
  expect(f.review).toMatch(/conflict/);
  expect(f.evidence).toHaveLength(2);
  expect(f.originals).toHaveLength(2);
  a.tasks[1].results[0].evidence[0].audit = "wrong";
  expect(consolidate(a)[0].sources).toEqual(["Website"]);
});
it("inverts effort and weights confidence", () => {
  const f = seed().audits[0].reports[0].findings[0];
  expect(
    rank({
      ...f,
      impact: 5,
      severity: 4,
      alignment: 3,
      outcome: 2,
      confidence: 1,
      effort: 5,
    }).score,
  ).toBe(63);
});
it("isolates report queries", () => {
  const [a, , b] = seed().audits;
  expect(answer(a, a.reports[0], questions[6]).refs).toHaveLength(1);
  for (const m of [
    answer(a, b.reports[0], questions[0]),
    answer(a, a.reports[0], "annual profit?"),
  ])
    expect(m.answer).toContain("sufficient evidence");
});
it("round trips storage and rejects corruption", () => {
  let data = "";
  vi.stubGlobal("localStorage", {
    getItem: () => data,
    setItem: (k: string, v: string) => {
      data = v;
    },
  });
  const db = seed();
  storage.write(db);
  expect(storage.read()).toEqual(db);
  data = "{}";
  expect(() => storage.read()).toThrow();
});
