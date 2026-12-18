import type { Audit } from "../types";
import type { Workspace } from "../hooks/useWorkspace";
import { current, approve, revise, modes, run, now } from "../services/engine";
import { agents } from "../services/specialists";
import { missing, names } from "../lib/intake";
import { Title, Badge, icons } from "./shared";
import { useState } from "react";
export default function AuditView({
  w,
  a,
  live,
}: {
  w: Workspace;
  a: Audit;
  live: boolean;
}) {
  const { save, go } = w,
    p = current(a),
    c = a.c,
    scope = Object.keys(p.instructions),
    cost = scope.length * 2;
  const [edit, set] = useState<Record<string, string>>();
  function event(s: string) {
    a.events.unshift(now() + " · " + s);
    save(s);
  }
  function start(retry = false) {
    void run(a, save, 1000, retry);
    go("/audits/" + a.id + "/execution");
  }
  const invalid = names.slice(0, 4).some((n) => !p.instructions[n]?.trim());
  const done = a.tasks.filter(
    (t) => !["Pending", "Running", "Retrying"].includes(t.status),
  );
  const running = a.status === "Running";
  const progress = a.tasks.reduce(
    (s, t) => s + (done.includes(t) ? 100 : t.progress),
    0,
  );
  const editable = ["Pending approval", "Approved"].includes(a.status);
  const limitations = missing(c);
  return (
    <>
      <Title
        title={live ? "Live execution" : "Audit plan · v" + p.version}
        sub={c.name + " / AUD-" + a.id + " / " + c.manager}
      >
        <Badge s={a.status} />
      </Title>
      {!live && (
        <article className="pad">
          <h2>{c.primary}</h2>
          <p>
            {c.industry} · {c.model} · {c.location} · {c.goals}
          </p>
          <section>
            Orchestrator · {c.priority} priority. {c.primary} directs specialist
            checks for {c.audience || c.industry}.{" "}
            {c.primary.match(/local/i)
              ? "Location signals receive higher alignment."
              : "Recommendations matching this outcome receive higher alignment."}{" "}
            Missing data limits coverage.
            <p>
              Illustrative estimate · 12 seconds in parallel · USD {cost} ·
              Simulated tools only
            </p>
          </section>
          {invalid && (
            <div className="notice">
              Incomplete coverage. Restore Website, SEO, Social Media and
              Competitor to approve.
            </div>
          )}
          {editable && (
            <div className="row">
              <button
                className="outlineBtn"
                onClick={() => set({ ...p.instructions })}
              >
                Edit plan
              </button>
              <button
                className="outlineBtn"
                onClick={() => {
                  revise(a);
                  set(undefined);
                  save("Regenerated • approval required");
                }}
              >
                Regenerate plan
              </button>
              <button className="link" onClick={() => w.fresh(c)}>
                Modify scope in new intake
              </button>
              <button
                className="error"
                onClick={() => {
                  if (confirm("Cancel this audit?")) {
                    a.status = "Cancelled";
                    event("Cancelled");
                  }
                }}
              >
                Cancel audit
              </button>
            </div>
          )}
        </article>
      )}
      {live && (
        <article className="pad text-center">
          <strong>Approved plan v{p.version} ↓ Orchestrator</strong>
          <progress value={progress} max={a.tasks.length * 100 || 1} />
          {Math.round(progress / a.tasks.length)}% · {done.length}/
          {a.tasks.length} settled ·{" "}
          {Math.round(
            ((a.end || Date.now()) - (a.start || a.end || Date.now())) / 1000,
          )}
          s · Simulated tools
        </article>
      )}
      <div className={live ? "nodes" : "grid2"}>
        {scope.map((n, i) => {
          const t = a.tasks.find((t) => t.name === n),
            Icon = icons[names.indexOf(n)],
            blocked = n === "Advertising" && c.ads !== "Available";
          return (
            <article className="pad" key={n}>
              <span className={"tile tone" + i}>
                <Icon size={19} />
              </span>
              <h3>{n} Agent</h3>
              <p>{agents[n].tool} · simulated</p>
              {live && t ? (
                <>
                  <Badge s={t.status} />
                  <progress value={t.progress} max={100} />
                  {t.progress}% · {t.elapsed}s
                  <p>
                    {t.results.length} findings · {t.retry} retries
                  </p>
                  <section>{t.logs.at(-1) || t.status}</section>
                  <details>
                    <summary>Execution logs</summary>
                    {t.logs.map((l, j) => (
                      <p key={j}>{l}</p>
                    ))}
                  </details>
                </>
              ) : (
                <>
                  {edit ? (
                    <textarea
                      value={edit[n]}
                      onChange={(e) => set({ ...edit, [n]: e.target.value })}
                    />
                  ) : (
                    <section>{p.instructions[n]}</section>
                  )}
                  <p>
                    Selected for {n.toLowerCase()} coverage · Output — findings
                    with evidence
                  </p>
                  <p>
                    Input ·{" "}
                    {n === "Competitor"
                      ? c.competitors || "Peer template"
                      : n === "Social Media"
                        ? c.instagram || "Profile template"
                        : n === "Advertising"
                          ? c.ads
                          : c.url}
                  </p>
                  <p>
                    Gaps ·{" "}
                    {limitations
                      .filter((x) =>
                        i === 4
                          ? /advertising/i.test(x)
                          : i === 1
                            ? /console/i.test(x)
                            : n === "Competitor"
                              ? /competitor/i.test(x)
                              : n === "Social Media"
                                ? /URL/i.test(x)
                                : /analytics/i.test(x),
                      )
                      .join(", ") || "None flagged"}
                  </p>
                  <Badge s={blocked ? "Awaiting Access" : "Eligible"} /> ~
                  {6 + i}s · $2
                </>
              )}
            </article>
          );
        })}
      </div>
      {live && (
        <article className="pad between">
          <h2>
            ↓ Consolidation →{" "}
            {a.reports.length && !running
              ? "Report ready"
              : a.status === "Failed"
                ? "No evidence. Retry to continue."
                : done.length === a.tasks.length
                  ? "Generating report…"
                  : "Waiting for specialists"}
          </h2>
          {a.reports.length > 0 && !running && (
            <button className="primary" onClick={() => go("/reports/" + a.id)}>
              Open report
            </button>
          )}
          {["Partial", "Failed"].includes(a.status) && (
            <button className="outlineBtn" onClick={() => start(true)}>
              Retry Failed Specialists
            </button>
          )}
        </article>
      )}
      <article className="pad">
        <h2>Needs attention</h2>
        <p>
          {limitations.join(" · ") || "No missing inputs"} · Unavailable inputs
          restrict validation.
        </p>
        {c.budget && +c.budget < cost && (
          <div className="notice">
            Estimated specialist cost exceeds budget. Review scope.
          </div>
        )}
        <div className="row">
          <button
            className="outlineBtn"
            onClick={() => event("Information requested locally")}
          >
            Request missing information
          </button>
          {scope.includes("Advertising") && c.ads !== "Available" && (
            <button
              className="outlineBtn"
              onClick={() => event("Advertising access requested locally")}
            >
              Request Access
            </button>
          )}
          <button
            className="link"
            onClick={() => event("Accepted limited coverage")}
          >
            Continue with limitations
          </button>
        </div>
        {a.events.map((x) => (
          <p key={x}>{x}</p>
        ))}
      </article>
      {!live && editable && (
        <>
          <article className="pad">
            <h2>Demo controls</h2>
            <div className="row">
              <select
                aria-label="Failure simulation"
                value={a.mode}
                onChange={(e) => {
                  a.mode = e.target.value;
                  save();
                }}
              >
                {modes.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <button
                className="outlineBtn"
                disabled={!!edit}
                onClick={() => {
                  c.ads = "Awaiting Access";
                  if (!scope.includes("Advertising")) c.scope += "|Advertising";
                  revise(a);
                  save("Access missing • new version");
                }}
              >
                Simulate missing advertising access
              </button>
            </div>
          </article>
          <article className="pad">
            <h2>Human approval required</h2>
            <p>Changes invalidate approval. Approver · {c.manager}</p>
            <div className="row">
              {edit ? (
                <button
                  className="primary"
                  onClick={() => {
                    revise(a, edit);
                    set(undefined);
                    save("Version saved • approval required");
                  }}
                >
                  Save new version
                </button>
              ) : p.approved ? (
                <button className="primary" onClick={() => start()}>
                  Start Audit
                </button>
              ) : (
                <>
                  <button
                    className="outlineBtn"
                    disabled={invalid}
                    onClick={() => {
                      approve(a);
                      save("Approved");
                    }}
                  >
                    Approve plan
                  </button>
                  <button
                    className="primary"
                    disabled={invalid}
                    onClick={() => {
                      approve(a);
                      start();
                    }}
                  >
                    Approve and Start Audit
                  </button>
                </>
              )}
            </div>
          </article>
        </>
      )}
      <article className="pad">
        <h2>Version history</h2>
        {a.plans.map((v) => (
          <details key={v.version}>
            <summary>
              v{v.version} ·{" "}
              {v.approved
                ? "Approved by " + v.by + " at " + v.approved
                : "Created " + v.time}
            </summary>
            {Object.entries(v.instructions).map(([k, s]) => (
              <p key={k}>
                {k} · {s}
              </p>
            ))}
          </details>
        ))}
      </article>
    </>
  );
}
