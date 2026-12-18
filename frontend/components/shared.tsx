import {
  ArrowUpRight,
  ChevronRight,
  Plus,
  Globe,
  Search,
  Share2,
  ChartNoAxesColumn,
  Megaphone,
} from "lucide-react";
import { Button } from "./ui/button";
import { path, type Workspace } from "../hooks/useWorkspace";
import type { Audit, Client } from "../types";
export const icons = [Globe, Search, Share2, ChartNoAxesColumn, Megaphone];
export const date = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export function Badge({ s }: { s: string }) {
  return (
    <span
      className={
        "badge " +
        (s.startsWith("Complet")
          ? "green"
          : /Failed|Timed|Cancelled/.test(s)
            ? "red"
            : /Pending|Awaiting|Retry/.test(s)
              ? "gold"
              : s === "Partial"
                ? "purple"
                : "blue")
      }
    >
      {s}
    </span>
  );
}
export function Brand({ c }: { c: Client }) {
  return (
    <span className="inline-flex items-center gap-3">
      <b className={"avatar a" + c.id}>{c.name.slice(0, 1).toUpperCase()}</b>
      <strong>{c.name}</strong>
    </span>
  );
}
export function Start({ w }: { w: Workspace }) {
  return (
    <Button onClick={() => w.go("/audits/new")}>
      <Plus size={18} />
      Start New Audit
    </Button>
  );
}
export function Title({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="between title">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {children}
    </div>
  );
}
export function Table({ rows, w }: { rows: Audit[]; w: Workspace }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {[
              "Client",
              "Audit ID",
              "Status",
              "Specialists",
              "Findings",
              "Date",
              "",
            ].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td>
                <button onClick={() => w.go("/clients/" + a.c.id)}>
                  <Brand c={a.c} />
                </button>
              </td>
              <td>#AUD-{a.id}</td>
              <td>
                <Badge s={a.status} />
              </td>
              <td>
                <div className="flex gap-1">
                  {Object.keys(a.plans.at(-1)!.instructions).map((n, i) => {
                    const Icon = icons[i];
                    return (
                      <span key={n} title={n} className={"mini tone" + i}>
                        <Icon size={14} />
                      </span>
                    );
                  })}
                </div>
              </td>
              <td>{a.reports.at(-1)?.findings.length ?? "—"}</td>
              <td>{date(a.date)}</td>
              <td>
                <button className="link" onClick={() => w.go(path(a))}>
                  {a.status === "Running"
                    ? "Resume audit"
                    : a.reports.length
                      ? "View report"
                      : a.status === "Pending approval"
                        ? "Review plan"
                        : "Resume audit"}
                  <ArrowUpRight size={14} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="pad">No matching audits.</p>}
    </div>
  );
}
export function Section({
  name,
  onClick,
}: {
  name: string;
  onClick: () => void;
}) {
  return (
    <div className="between pad">
      <h2>{name}</h2>
      <button className="link" onClick={onClick}>
        View all <ChevronRight size={15} />
      </button>
    </div>
  );
}
