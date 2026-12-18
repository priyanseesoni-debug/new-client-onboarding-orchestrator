import { names, samples } from "../lib/intake";
import { planner, inspect, consolidate } from "./specialists";
import type { Audit, Client, Task, DB } from "../types";
export const now = () => new Date().toISOString();
export const current = (a: Audit) => a.plans[a.plans.length - 1];
export function create(c: Client, id: string, date = now()): Audit {
  return {
    id,
    c: { ...c },
    date,
    plans: [{ ...planner.generate(c), time: date }],
    tasks: [],
    reports: [],
    status: "Pending approval",
    events: [],
    mode: "Normal",
  };
}
export function revise(a: Audit, edit?: Record<string, string>) {
  if (!["Pending approval", "Approved"].includes(a.status)) return;
  a.plans.push({
    ...planner.generate(a.c),
    version: current(a).version + 1,
    ...(edit ? { instructions: edit } : {}),
  });
  a.status = "Pending approval";
}
export function approve(a: Audit, time = now()) {
  if (
    a.status !== "Pending approval" ||
    !names.slice(0, 4).every((n) => current(a).instructions[n]?.trim())
  )
    return;
  Object.assign(current(a), { approved: time, by: a.c.manager });
  a.status = "Approved";
}
const tasks = (a: Audit): Task[] =>
  Object.keys(current(a).instructions).map((name) => ({
    name,
    status:
      name === "Advertising" && a.c.ads !== "Available"
        ? "Awaiting Access"
        : "Pending",
    elapsed: 0,
    progress: 0,
    logs: [],
    retry: 0,
    results: [],
  }));
function finish(a: Audit, time = now()) {
  a.end = Date.parse(time);
  const findings = consolidate(a);
  if (!findings.length) {
    a.status = "Failed";
    return;
  }
  a.status = a.tasks.some(
    (t) => t.status === "Failed" || t.status === "Timed Out",
  )
    ? "Partial"
    : a.tasks.some((t) => t.status === "Awaiting Access")
      ? "Awaiting Additional Information"
      : "Complete";
  a.reports.push({
    time,
    status: a.status,
    version: a.reports.length + 1,
    coverage: a.tasks.map((t) => t.name + " • " + t.status),
    findings,
    messages: [],
  });
}
export const modes = [
  "Normal",
  "Temporary social failure",
  "Persistent social failure",
  "Social timeout",
  "All fail",
];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const active = new WeakSet<Audit>();
export async function run(
  a: Audit,
  save: () => void,
  unit = 1000,
  recover = false,
) {
  if (
    active.has(a) ||
    !current(a).approved ||
    !["Approved", "Running", "Partial", "Failed"].includes(a.status)
  )
    return;
  active.add(a);
  try {
    if (a.status === "Approved") a.tasks = tasks(a);
    if (recover) a.mode = "Normal";
    if (a.status !== "Running") a.start = Date.now();
    a.status = "Running";
    a.end = undefined;
    save();
    await Promise.allSettled(
      a.tasks
        .filter(
          (t) =>
            !["Completed", "Awaiting Access", "Skipped"].includes(t.status),
        )
        .map(async (t) => {
          const log = (s: string) => {
            t.logs.push(new Date().toLocaleTimeString() + " · " + s);
            save();
          };
          const ticks = 6 + names.indexOf(t.name),
            social = t.name === "Social Media";
          const start = Date.now();
          const clock = setInterval(() => {
            t.elapsed = Math.round((Date.now() - start) / 1000);
            save();
          }, 1000);
          try {
            for (let attempt = 0; attempt < 2; attempt++) {
              t.status = "Running";
              t.progress = 0;
              log("Inspecting " + t.name + " inputs");
              const abort = new AbortController();
              const timer = setTimeout(() => abort.abort(), unit * (ticks + 3));
              try {
                for (let i = 1; i <= ticks; i++) {
                  await wait(unit);
                  if (abort.signal.aborted) throw Error("Timed Out");
                  t.elapsed = Math.round((Date.now() - start) / 1000);
                  t.progress = Math.floor((i * 95) / ticks);
                  if (i === 2) {
                    if (social && a.mode === modes[3])
                      await new Promise<void>((_, reject) =>
                        abort.signal.addEventListener("abort", () =>
                          reject(Error("Timed Out")),
                        ),
                      );
                    if (
                      a.mode === modes[4] ||
                      (social &&
                        (a.mode === modes[2] ||
                          (a.mode === modes[1] && !attempt)))
                    )
                      throw Error("Failed");
                  }
                  log(
                    i === ticks
                      ? "Validating findings"
                      : i > ticks / 2
                        ? "Collecting evidence"
                        : current(a).instructions[t.name].split(".")[0],
                  );
                }
                t.results = inspect(a, t, now());
                t.status = "Completed";
                t.progress = 100;
                log("Completed");
                return;
              } catch (e) {
                t.status = (e as Error).message;
                t.elapsed = Math.round((Date.now() - start) / 1000);
                log(t.status + " · simulated tool error");
                if (!attempt) {
                  t.status = "Retrying";
                  t.retry++;
                  log("Retrying once");
                  await wait(unit);
                }
              } finally {
                clearTimeout(timer);
              }
            }
          } finally {
            clearInterval(clock);
          }
        }),
    );
    a.events.unshift(now() + " · Consolidating recommendations");
    save();
    await wait(unit);
    finish(a);
    save();
  } finally {
    active.delete(a);
  }
}
export function seed(): DB {
  const audits = Array.from({ length: 22 }, (_, i) => {
    const date = new Date(
      Date.now() -
        [
          0, 0, 1, 2, 2, 2, 3, 4, 5, 5, 5, 6, 7, 8, 8, 9, 10, 10, 10, 11, 12,
          13,
        ][i] *
          86400000,
    ).toISOString();
    const a = create(samples[i % 6], String(1042 - i), date);
    if (i === 1 || i === 6) return a;
    approve(a, date);
    if (i === 4) return a;
    a.tasks = tasks(a);
    a.start = Date.parse(date) - 8000;
    for (const t of a.tasks) {
      t.status =
        (i === 2 || i === 8) && t.name === "Social Media"
          ? "Failed"
          : "Completed";
      t.progress = t.status === "Failed" ? 30 : 100;
      t.elapsed = 8;
      t.logs = [date + " · " + t.status];
      if (t.progress === 100) t.results = inspect(a, t, date);
    }
    finish(a, date);
    return a;
  });
  return {
    clients: samples.map((c) => ({ ...c })),
    audits,
    step: 0,
    manual: 20.5,
    assisted: 7,
  };
}
