import type { Audit, Report, Message } from "../types";
import { missing } from "../lib/intake";
export const questions = [
  "What should we fix first?",
  "Why is this recommendation critical?",
  "Which SEO issues have the highest business impact?",
  "What are the quickest wins?",
  "Which specialist failed?",
  "What information is missing?",
  "Which findings were merged?",
  "How can we improve online orders?",
  "Which recommendations require the least effort?",
  "What should the client focus on in the next 30 days?",
];
export function answer(a: Audit, r: Report, q: string): Message {
  const msg = {
    q,
    time: new Date().toISOString(),
    answer:
      "The current audit does not contain sufficient evidence to answer this question.",
    refs: [] as string[],
  };
  if (
    !a.reports.includes(r) ||
    r.findings.some((f) => f.client !== a.c.id || f.audit !== a.id)
  )
    return msg;
  const text = q
    .trim()
    .toLowerCase()
    .replace(/[?.!]+$/, "");
  const i = questions.findIndex((x) => x.toLowerCase().slice(0, -1) === text);
  const intent =
    i >= 0
      ? i
      : [
          "fix first|top priority",
          "critical",
          "seo issues",
          "quick wins",
          "failed|failures",
          "missing information",
          "merged|duplicates",
          "online orders",
          "least effort",
          "30 days",
        ].findIndex((x) => new RegExp("^(" + x + ")$").test(text));
  if (intent < 0) return msg;
  const f = r.findings;
  const rows = [
    f.slice(0, 1),
    f.filter((x) => x.priority === "Critical"),
    f
      .filter((x) => x.sources.includes("SEO"))
      .sort((x, y) => y.impact - x.impact),
    f.filter((x) => x.effort <= 2),
    [],
    [],
    f.filter((x) => x.sources.length > 1),
    f.filter((x) => x.outcome >= 4 && x.sources.includes("Website")),
    f.filter((x) => x.effort === Math.min(...f.map((y) => y.effort))),
    f.slice(0, 3),
  ][intent];
  if (rows.length && intent === 1) rows.sort((a, b) => b.score - a.score);
  const issues = r.coverage.filter((x) => !x.endsWith("Completed"));
  if (rows.length || intent === 4 || intent === 5)
    msg.answer = [
      a.c.name + " · " + a.c.primary,
      ...issues,
      intent === 4 && !issues.length ? "No failures recorded." : "",
      intent === 5 ? missing(a.c).join(", ") || "No flagged gaps." : "",
      ...rows.map(
        (x) =>
          x.title +
          " (" +
          x.score +
          ") — " +
          x.action +
          ". Impact " +
          x.impact +
          "/5, alignment " +
          x.alignment +
          "/5, effort " +
          x.effort +
          "/5.",
      ),
    ]
      .filter(Boolean)
      .join(" ");
  msg.refs = rows.map((x) => x.id);
  return msg;
}
