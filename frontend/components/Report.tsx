import { ArrowUpRight } from "lucide-react";
import { useState, useRef } from "react";
import type { Audit, Finding } from "../types";
import type { Workspace } from "../hooks/useWorkspace";
import { missing } from "../lib/intake";
import { weights } from "../services/specialists";
import { questions, answer } from "../services/chat";
import { Title, Badge, date } from "./shared";
export default function ReportView({ a, w }: { a: Audit; w: Workspace }) {
  const [index, pick] = useState(a.reports.length - 1),
    r = a.reports[index],
    f = r.findings,
    c = a.c;
  const [filters, set] = useState<Record<string, string>>({}),
    [sort, order] = useState<"score" | "impact" | "effort" | "confidence">(
      "score",
    ),
    [q, ask] = useState(""),
    [focus, view] = useState<Finding>();
  const drawer = useRef<HTMLDialogElement>(null);
  function open(x: Finding) {
    view(x);
    drawer.current?.showModal();
  }
  function send(s: string) {
    if (!s.trim()) return;
    r.messages.push(answer(a, r, s));
    ask("");
    w.save();
  }
  const keys = [
    "department",
    "sources",
    "severity",
    "priority",
    "effort",
    "confidence",
  ] as const;
  const rows = f
    .filter((x) =>
      keys.every(
        (k) => !filters[k] || [x[k]].flat().map(String).includes(filters[k]),
      ),
    )
    .sort((x, y) => (x[sort] - y[sort]) * (sort === "effort" ? 1 : -1));
  const raw = f.flatMap((x) => x.originals).length;
  const done = r.coverage.filter((x) => x.endsWith("Completed")).length;
  return (
    <>
      <Title
        title={c.name + " audit report"}
        sub={
          c.url + " · AUD-" + a.id + " · " + date(r.time) + " · " + c.manager
        }
      >
        <button className="primary" onClick={() => window.print()}>
          Export PDF
        </button>
      </Title>
      <article className="pad">
        <div className="between">
          <Badge s={r.status} />
          <strong>Demo data · All findings and evidence are synthetic</strong>
          <select
            aria-label="Report version"
            value={index}
            onChange={(e) => pick(+e.target.value)}
          >
            {a.reports.map((v, i) => (
              <option key={i} value={i}>
                Report v{v.version}
              </option>
            ))}
          </select>
        </div>
        <h2>Executive summary</h2>
        <p>{c.goals}</p>
        <section>
          To support <b>{c.primary}</b>, start with {f[0].action.toLowerCase()}.{" "}
          {f[0].description}. Validate against real data before acting.
        </section>
        <h3>
          Scope & coverage · {done}/{r.coverage.length}
        </h3>
        <progress value={done} max={r.coverage.length} />
        <div className="row">
          {r.coverage.map((x) => (
            <span
              key={x}
              className={x.endsWith("Completed") ? "green badge" : "gold badge"}
            >
              {x}
            </span>
          ))}
        </div>
        <div className="notice">
          Limitations · {missing(c).join(" · ") || "Synthetic inputs only"}{" "}
          {r.status !== "Complete" && " · Incomplete specialist coverage"}
        </div>
        <button
          className="link"
          onClick={() => w.go("/audits/" + a.id + "/execution")}
        >
          View execution, request access or retry →
        </button>
        <h3>Consolidation</h3>
        {raw} original · {raw - f.length} merged · {f.length} unique · {done}{" "}
        contributors · {f.filter((x) => x.review).length} requiring review
        <div className="grid2 distributions">
          {(["severity", "department", "priority"] as const).map((k) => (
            <section key={k}>
              <h3 className="capitalize">{k}</h3>
              {Array.from(new Set(f.map((x) => x[k]))).map((v) => {
                const n = f.filter((x) => x[k] === v).length;
                return (
                  <div key={v} className="between">
                    {v}
                    <progress
                      style={{ width: "55%" }}
                      value={n}
                      max={f.length}
                    />
                    {n}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
        <section className="action-guide">
          <h2>What should we tackle first?</h2>
          <p>
            Impact estimates the business benefit. Effort estimates how much
            work the change takes. Select a change to check its evidence.
          </p>
          {f.map((x) => {
            const quick = x.impact >= 4 && x.effort <= 2;
            const label = x.review
              ? "Verify first"
              : quick
                ? "Quick win"
                : x.impact >= 4
                  ? "Plan ahead"
                  : x.effort <= 2
                    ? "Small improvement"
                    : "Lower priority";
            const level = (n: number) =>
              n >= 4 ? "High" : n === 3 ? "Medium" : "Low";
            return (
              <div className="action-line" key={x.id}>
                <span
                  className={
                    "badge " + (x.review ? "gold" : quick ? "green" : "blue")
                  }
                >
                  {label}
                </span>
                <button className="link" onClick={() => open(x)}>
                  {x.action
                    .replace(
                      "Compress the hero and preload its responsive source",
                      "Reduce the homepage banner image size and load it sooner",
                    )
                    .replace(
                      "Pin the primary action above the fold",
                      "Show the main button without making mobile users scroll",
                    )}{" "}
                  <ArrowUpRight
                    size={15}
                    className="shrink-0"
                    aria-hidden="true"
                  />
                </button>
                <span className="printOnly">{x.action}</span>
                <div>
                  <b>{level(x.impact)} impact</b> · {x.impact}/5
                  <progress
                    aria-label="Business impact"
                    value={x.impact}
                    max={5}
                  />
                </div>
                <div>
                  <b>{level(x.effort)} effort</b> · {x.effort}/5
                  <progress
                    aria-label="Implementation effort"
                    value={x.effort}
                    max={5}
                  />
                </div>
              </div>
            );
          })}
        </section>
        {f.some((x) => x.sources.includes("Competitor")) && (
          <>
            <h3>Competitor comparison · synthetic, unverified</h3>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Positioning</th>
                    <th>Next step</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{c.name}</td>
                    <td>Standalone offer</td>
                    <td>Browse</td>
                  </tr>
                  <tr>
                    <td>{c.competitors || "Peer template"}</td>
                    <td>Comparison at entry</td>
                    <td>Compare options</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </article>
      <article className="pad">
        <h2>Prioritised recommendations</h2>
        <div className="row screen">
          {keys.map((k) => (
            <select
              key={k}
              aria-label={k}
              value={filters[k] || ""}
              onChange={(e) => set({ ...filters, [k]: e.target.value })}
            >
              <option value="">{k === "sources" ? "Specialist" : k}</option>
              {Array.from(
                new Set(f.flatMap((x) => [x[k]].flat().map(String))),
              ).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ))}
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => order(e.target.value as typeof sort)}
          >
            {["score", "impact", "effort", "confidence"].map((v) => (
              <option key={v} value={v}>
                Sort by {v}
              </option>
            ))}
          </select>
        </div>
        {!rows.length && <p>No matches.</p>}
        {[...rows, ...f.filter((x) => !rows.includes(x))].map((x) => (
          <section className={rows.includes(x) ? "" : "printOnly"} key={x.id}>
            <div className="between">
              <h3>{x.title}</h3>
              <Badge s={x.priority + " · " + x.score} />
            </div>
            <p>
              {x.sources.join(" + ")} {x.sources.length > 1 ? "· Merged" : ""} ·{" "}
              {x.department} · Severity {x.severity} · Effort {x.effort} ·
              Confidence {x.confidence}
            </p>
            <div className="my-3">
              {x.description}. <b>{x.action}.</b>
            </div>
            {x.review && (
              <div className="notice">
                {x.review}{" "}
                <button
                  className="link"
                  onClick={() => {
                    a.events.unshift(
                      new Date().toISOString() +
                        " · Review requested for " +
                        x.id,
                    );
                    w.save("Marked for specialist review");
                  }}
                >
                  Mark for specialist review
                </button>
              </div>
            )}
            <p>Evidence · {x.evidence.map((e) => e.id).join(", ")}</p>
            <div className="row">
              <button className="outlineBtn" onClick={() => open(x)}>
                View Evidence
              </button>
              <button className="link" onClick={() => open(x)}>
                Why this priority?
              </button>
            </div>
          </section>
        ))}
      </article>
      <article className="pad">
        <h2>30-day action plan</h2>
        {[
          "Days 1–7 · Quick wins",
          "Days 8–20 · Larger changes",
          "Days 21–30 · Validate with specialists",
        ].map((s, i) => (
          <section key={s}>
            <b>{s}</b>
            <p>
              {f
                .filter((x) => (x.review ? 2 : x.effort <= 2 ? 0 : 1) === i)
                .map((x) => x.action)
                .join(" • ") || "Measure progress against " + c.primary}
            </p>
          </section>
        ))}
      </article>
      <article className="pad screen">
        <h2>Report assistant · Demo Mode</h2>
        <div className="row">
          {questions.map((s) => (
            <button key={s} className="outlineBtn" onClick={() => send(s)}>
              {s}
            </button>
          ))}
        </div>
        {r.messages.map((m, i) => (
          <section key={i}>
            <b>{m.q}</b>
            <p>{m.answer}</p>
            {f
              .filter((x) => m.refs.includes(x.id))
              .map((x) => (
                <button
                  key={x.id}
                  className="link mr-3"
                  onClick={() => open(x)}
                >
                  ↗ {x.title}
                </button>
              ))}
          </section>
        ))}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(q);
          }}
        >
          <input
            placeholder="Ask about this audit"
            value={q}
            onChange={(e) => ask(e.target.value)}
          />
          <button className="primary shrink-0 whitespace-nowrap">Ask</button>
        </form>
      </article>
      <dialog ref={drawer}>
        {focus && (
          <>
            <button
              className="outlineBtn"
              onClick={() => drawer.current?.close()}
            >
              Close
            </button>
            <h2>{focus.title}</h2>
            <h3>Why this priority? · {focus.score}/100</h3>
            <p>
              {c.primary} ·{" "}
              {focus.alignment === 5
                ? "Direct objective match"
                : "Indirect objective match"}{" "}
              · Effort {focus.effort}/5
            </p>
            {Object.entries(weights).map(([k, v]) => (
              <div className="between my-3" key={k}>
                {k}
                <b>
                  {
                    { ...focus, ease: 6 - focus.effort }[
                      k as keyof typeof weights
                    ]
                  }
                  /5 × {v}%
                </b>
              </div>
            ))}
            <h3>Synthetic evidence</h3>
            {focus.evidence.map((e) => (
              <section key={e.id}>
                <b>
                  {e.source} · {e.tool}
                </b>
                <p>{e.asset}</p>
                {e.observation} · {e.data}
                <p>
                  {e.id} · {e.time}
                </p>
              </section>
            ))}
            Originals · {focus.originals.join(", ")}
          </>
        )}
      </dialog>
    </>
  );
}
