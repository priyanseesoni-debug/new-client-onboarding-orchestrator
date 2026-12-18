"use client";
import {
  LayoutDashboard,
  Users,
  SquarePlus,
  History,
  Files,
  Settings,
  Search,
  Bell,
  Menu,
  ChevronRight,
  X,
  FlaskConical,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { path, useWorkspace, type Workspace } from "../../hooks/useWorkspace";
import Dashboard from "../../components/Dashboard";
import Wizard from "../../components/Intake";
import AuditView from "../../components/Audit";
import ReportView from "../../components/Report";
import {
  Title,
  Start,
  Table,
  Brand,
  Badge,
  date,
} from "../../components/shared";
const routes = [
    "/dashboard",
    "/clients",
    "/audits/new",
    "/audits/history",
    "/reports",
    "/settings",
  ],
  labels = [
    "Dashboard",
    "Clients",
    "New Audit",
    "Audit History",
    "Reports",
    "Settings",
  ];
function Content({ w }: { w: Workspace }) {
  const { url, go, db, save } = w,
    [query, set] = useState("");
  const [, kind, id, part] = url.split("/"),
    a = db.audits.find((x) => x.id === id),
    c = db.clients.find((x) => x.id === id);
  const search = (
    <input
      placeholder="Filter by client, status or ID"
      value={query}
      onChange={(e) => set(e.target.value)}
    />
  );
  const match = (s: string) => s.toLowerCase().includes(query.toLowerCase());
  if (url === "/" || url === "/dashboard") return <Dashboard w={w} />;
  if (url === "/clients/new" || (part === "edit" && c))
    return <Wizard w={w} edit={c} createOnly />;
  if (url === "/audits/new") return <Wizard w={w} />;
  if (kind === "clients" && c)
    return (
      <>
        <Title
          title={c.name}
          sub={c.industry + " · " + c.url + " · " + c.manager}
        >
          <div className="row">
            <button className="outlineBtn" onClick={() => go(url + "/edit")}>
              Edit client
            </button>
            <button className="primary" onClick={() => w.fresh(c)}>
              Start New Audit
            </button>
          </div>
        </Title>
        <article className="pad">
          <h2>Client profile</h2>
          {c.description}
          <p>
            {c.country} · {c.model} · {c.primary}
          </p>
        </article>
        <article>
          <Table w={w} rows={db.audits.filter((x) => x.c.id === id)} />
        </article>
      </>
    );
  if (url === "/clients")
    return (
      <>
        <Title
          title="Clients"
          sub="Fictional onboarding examples only. No client relationship implied."
        >
          <button className="primary" onClick={() => go("/clients/new")}>
            Create client
          </button>
        </Title>
        {search}
        <div className="grid2">
          {db.clients.map((x) => {
            const last = db.audits.find((y) => y.c.id === x.id);
            return (
              match([x.name, x.id, last?.status].join(" ")) && (
                <article key={x.id} className="pad">
                  <div className="between">
                    <Brand c={x} />
                    <Badge s={last?.status || "New"} />
                  </div>
                  <section>
                    {x.industry} · {x.manager}
                    <p>{x.url}</p>
                    {last && (
                      <p>
                        {date(last.date)} ·{" "}
                        {last.reports.at(-1)?.findings.length || 0} findings
                      </p>
                    )}
                  </section>
                  <div className="between">
                    <button
                      className="link"
                      onClick={() => go("/clients/" + x.id)}
                    >
                      Client details →
                    </button>
                    <button className="outlineBtn" onClick={() => w.fresh(x)}>
                      Start audit
                    </button>
                  </div>
                </article>
              )
            );
          })}
        </div>
      </>
    );
  if (kind === "reports" && a?.reports.length)
    return <ReportView w={w} a={a} />;
  if (kind === "audits" && a)
    return (
      <AuditView w={w} a={a} live={part === "execution" && !!a.tasks.length} />
    );
  if (url === "/reports" || url === "/audits/history")
    return (
      <>
        <Title
          title={kind === "reports" ? "Reports" : "Audit history"}
          sub="Browse locally stored audit records."
        >
          <Start w={w} />
        </Title>
        {search}
        <article>
          <Table
            w={w}
            rows={db.audits.filter(
              (x) =>
                (kind !== "reports" || x.reports.length) &&
                match(x.c.name + " AUD-" + x.id + " " + x.status),
            )}
          />
        </article>
      </>
    );
  if (url === "/settings")
    return (
      <>
        <Title title="Settings" sub="Maya Patel · Demo account manager" />
        <article className="pad">
          <h2>Illustrative effort assumptions</h2>
          <p>
            Person-hours per completed audit, independent of elapsed time. These
            estimates are unverified.
          </p>
          <div className="grid2">
            {(["manual", "assisted"] as const).map((k) => (
              <label key={k}>
                {k} hours
                <input
                  type="number"
                  min="0"
                  step=".5"
                  value={db[k]}
                  onChange={(e) => {
                    db[k] = Math.max(0, +e.target.value);
                    save();
                  }}
                />
              </label>
            ))}
          </div>
        </article>
        <article className="pad">
          <h2>Demo controls</h2>
          <p>
            Use the plan screen to simulate a timeout, failure or missing access
            before starting. All tools, data and requests are local simulations.
          </p>
          <div className="row">
            <button className="primary" onClick={() => w.fresh()}>
              Start fresh demo
            </button>
            <button className="outlineBtn" onClick={w.reset}>
              Reset Demo Data
            </button>
          </div>
        </article>
      </>
    );
  return (
    <button onClick={() => go("/dashboard")}>
      Page unavailable · Return to dashboard
    </button>
  );
}
export default function Page() {
  const w = useWorkspace(),
    [menu, toggle] = useState(false),
    [panel, set] = useState(""),
    [q, query] = useState("");
  if (!w.db)
    return (
      <main className="animate-pulse">
        <article className="pad">
          Loading workspace…
          <div className="h-36 mt-5 bg-slate-100 rounded-lg" />
        </article>
      </main>
    );
  const { db, url } = w;
  function go(s: string) {
    toggle(false);
    set("");
    query("");
    w.go(s);
  }
  const index =
    url === "/"
      ? 0
      : url === "/audits/new"
        ? 2
        : url.startsWith("/audits/")
          ? 3
          : routes.findIndex((x) => url.startsWith(x));
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set("");
          toggle(false);
        }
      }}
    >
      <aside className={menu ? "open" : ""}>
        <button className="logo" onClick={() => go("/dashboard")}>
          <span />
          Onboard<span className="text-teal-300">AI</span>
        </button>
        <small>WORKSPACE</small>
        {[LayoutDashboard, Users, SquarePlus, History, Files, Settings].map(
          (Icon, i) => (
            <button
              key={i}
              className={"nav " + (index === i ? "active" : "")}
              onClick={() => go(routes[i])}
            >
              <Icon size={19} />
              {labels[i]}
            </button>
          ),
        )}
        <div className="mt-auto">
          <button className="nav control" onClick={() => go("/settings")}>
            <SlidersHorizontal size={17} />
            Demo controls
          </button>
          <div className="foot">
            <b>E2M Solutions</b>
            <p>AI Adoption · Project #23</p>
          </div>
        </div>
      </aside>
      {menu && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 bg-black/30 z-20"
          onClick={() => toggle(false)}
        />
      )}
      <header>
        <button
          className="mobile"
          aria-label="Menu"
          onClick={() => toggle(true)}
        >
          <Menu />
        </button>
        <div className="crumb">
          <button onClick={() => go("/dashboard")}>
            <LayoutDashboard size={16} />
            Workspace
          </button>
          <ChevronRight size={15} />
          <b>{labels[index]}</b>
        </div>
        <div className="search">
          <Search size={17} />
          <input
            placeholder="Search clients, audits, reports…"
            value={q}
            onFocus={() => set("Search")}
            onChange={(e) => {
              query(e.target.value);
              set("Search");
            }}
          />
        </div>
        <span className="demo">
          <FlaskConical size={14} />
          Demo Mode
        </span>
        <button
          aria-label="Notifications"
          className="relative"
          onClick={() => set("Notifications")}
        >
          <Bell size={20} />
          {db.audits.some((x) => x.status === "Pending approval") && <em />}
        </button>
        <button className="profile" onClick={() => go("/settings")}>
          <b className="avatar">MP</b>
          <span>
            Maya Patel<p>Account Manager</p>
          </span>
          <ChevronDown size={15} />
        </button>
      </header>
      {panel && (
        <>
          <button
            className="fixed inset-0 z-10"
            aria-label="Dismiss"
            onClick={() => set("")}
          />
          <article className="popover pad">
            <div className="between">
              <h2>{panel}</h2>
              <button onClick={() => set("")}>
                <X size={16} />
              </button>
            </div>
            {[
              ...(panel === "Search"
                ? db.clients.map((c) => [
                    c.name + " · Client",
                    "/clients/" + c.id,
                  ])
                : []),
              ...db.audits.map((x) => [
                x.c.name +
                  " · AUD-" +
                  x.id +
                  " · " +
                  x.status +
                  (x.reports.length ? " report" : ""),
                path(x),
              ]),
            ]
              .filter(
                ([s]) =>
                  panel !== "Search" ||
                  s.toLowerCase().includes(q.toLowerCase()),
              )
              .map(([s, u]) => (
                <button key={u} className="result" onClick={() => go(u)}>
                  {s}
                </button>
              ))}
          </article>
        </>
      )}
      <main onClick={() => set("")}>
        <motion.div
          className="stack"
          key={url}
          initial={{ opacity: 0.6, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Content w={w} />
          <p className="disclose">
            OnboardAI · Intelligent Client Onboarding & Audit Orchestration ·
            Fictional clients and synthetic evidence only
          </p>
        </motion.div>
      </main>
      {w.toast && <div role="status">{w.toast}</div>}
    </div>
  );
}
