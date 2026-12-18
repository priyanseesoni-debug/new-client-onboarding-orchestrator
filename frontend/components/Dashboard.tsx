import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Users,
  CheckCheck,
  Activity,
  ClipboardCheck,
  ChartPie,
  Clock3,
} from "lucide-react";
import { useState } from "react";
import type { Workspace } from "../hooks/useWorkspace";
import { Table, Title, Start, Section } from "./shared";
import { names } from "../lib/intake";
export default function Dashboard({ w }: { w: Workspace }) {
  const { audits: a, clients, manual, assisted } = w.db,
    [days, set] = useState(14);
  const groups = ["Complete", "Active", "Pending approval", "Partial"].map(
    (label, i) => ({
      label,
      color: ["#12b6a1", "#3278f5", "#f7af43", "#9071ea"][i],
      value: a.filter(
        (x) =>
          [
            x.status === "Complete",
            ["Approved", "Running"].includes(x.status),
            x.status === "Pending approval",
            ["Partial", "Awaiting Additional Information"].includes(x.status),
          ][i],
      ).length,
    }),
  );
  const data = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i - days + 1);
    const rows = a.filter(
      (x) => new Date(x.date).toDateString() === d.toDateString(),
    );
    return {
      day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      Started: rows.length,
      Completed: a.filter(
        (x) =>
          x.status === "Complete" &&
          new Date(x.reports.at(-1)!.time).toDateString() === d.toDateString(),
      ).length,
    };
  });
  const other = a.filter((x) =>
    ["Cancelled", "Failed"].includes(x.status),
  ).length;
  if (other)
    groups.push({
      label: "Failed or cancelled",
      color: "#e45c68",
      value: other,
    });
  const tasks = a.flatMap((x) => x.tasks);
  return (
    <>
      <Title
        title="Dashboard"
        sub="Overview of your client onboarding and audit activity."
      >
        <Start w={w} />
      </Title>
      <div className="metrics">
        {[Users, CheckCheck, Activity, ClipboardCheck, ChartPie, Clock3].map(
          (Icon, i) => (
            <article
              key={i}
              title={
                i === 5
                  ? "Illustrative person-hours per complete audit × completed audits"
                  : ""
              }
            >
              <span className={"tile tone" + i}>
                <Icon size={20} />
              </span>
              <h1>
                {
                  [
                    clients.length,
                    ...groups.slice(0, 4).map((g) => g.value),
                    Number(((manual - assisted) * groups[0].value).toFixed(1)) +
                      "h",
                  ][i]
                }
              </h1>
              <p>
                {
                  [
                    "Total clients",
                    "Completed audits",
                    "Active audits",
                    "Pending approvals",
                    "Partial audits",
                    "Est. hours saved*",
                  ][i]
                }
              </p>
            </article>
          ),
        )}
      </div>
      <div className="charts">
        <article className="pad">
          <div className="between">
            <h2>Audit activity</h2>
            <select
              aria-label="Period"
              value={days}
              onChange={(e) => set(+e.target.value)}
            >
              {[7, 14, 30].map((d) => (
                <option value={d} key={d}>
                  Last {d} days
                </option>
              ))}
            </select>
          </div>
          <div className="row legend">
            <span>
              <i />
              Started
            </span>
            <span>
              <i style={{ background: "#0cb29c" }} />
              Completed
            </span>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={data} margin={{ left: -30, right: 20, top: 10 }}>
              <defs>
                <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#3479fc" stopOpacity=".23" />
                  <stop offset="100%" stopColor="#3479fc" stopOpacity=".01" />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                strokeDasharray="4 4"
                stroke="#dce4ef"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                minTickGap={22}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                domain={[0, "dataMax + 1"]}
              />
              <Tooltip />
              {["Started", "Completed"].map((key, i) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={i ? "#0cb29c" : "#3479fc"}
                  strokeWidth={2.5}
                  fill={i ? "none" : "url(#fill)"}
                  strokeDasharray={i ? "6 4" : undefined}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </article>
        <article className="pad">
          <h2>Audit status</h2>
          <div className="donut">
            <div className="relative">
              <PieChart width={166} height={180}>
                <Pie
                  data={groups}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={59}
                  outerRadius={78}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={2}
                >
                  {groups.map((g) => (
                    <Cell key={g.label} fill={g.color} />
                  ))}
                </Pie>
              </PieChart>
              <div className="center">
                <h1>{groups.reduce((s, g) => s + g.value, 0)}</h1>
                <p>Audits</p>
              </div>
            </div>
            <div className="grow">
              {groups.map((g) => (
                <div className="between my-4" key={g.label}>
                  <span>
                    <i style={{ background: g.color }} />
                    {g.label}
                  </span>
                  <b>{g.value}</b>
                </div>
              ))}
            </div>
          </div>
          <p className="border-t pt-3">
            * Illustrative effort saved · {manual}h manual vs {assisted}h
            assisted per complete audit.
          </p>
        </article>
      </div>
      <article>
        <Section name="Recent audits" onClick={() => w.go("/audits/history")} />
        <Table rows={a.slice(0, 5)} w={w} />
      </article>
      <article>
        <Section
          name="Pending approvals"
          onClick={() => w.go("/audits/history")}
        />
        <Table rows={a.filter((x) => x.status === "Pending approval")} w={w} />
      </article>
      <article>
        <Section name="Recent reports" onClick={() => w.go("/reports")} />
        <Table rows={a.filter((x) => x.reports.length).slice(0, 3)} w={w} />
      </article>
      <article className="pad">
        <h2>Specialist overview</h2>
        <div className="grid5">
          {names.map((n) => (
            <div key={n}>
              {n}
              <p>
                {
                  tasks.filter((t) => t.name === n && t.status === "Completed")
                    .length
                }{" "}
                completed ·{" "}
                {
                  tasks.filter(
                    (t) =>
                      t.name === n &&
                      ["Failed", "Timed Out"].includes(t.status),
                  ).length
                }{" "}
                failed
              </p>
            </div>
          ))}
        </div>
        <p>
          {a
            .flatMap((x) => x.reports.at(-1)?.findings || [])
            .reduce((n, f) => n + f.originals.length - 1, 0)}{" "}
          duplicates removed across latest reports
        </p>
      </article>
    </>
  );
}
