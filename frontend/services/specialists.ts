import type {
  Specialist,
  Sample,
  Client,
  Planner,
  Finding,
  Audit,
  Task,
} from "../types";
import { names, canonical } from "../lib/intake";
const local = (c: Client) =>
  /bakery|local|restaurant/i.test(c.industry + c.primary);
const speed = (seo: boolean): Sample => [
  "PAGE_SPEED_HOME",
  seo
    ? "Homepage performance may affect organic visibility"
    : "Homepage loading speed is slow",
  seo
    ? "Slow rendering could weaken search visibility"
    : "Large images can delay purchasing",
  seo ? "LCP 4.1 s" : "Hero image 3.2 MB",
  "Compress the hero and preload its responsive source",
  "Engineering",
  5,
  5,
  5,
  2,
  4,
  "sales|conversion|traffic",
];
export const agents: Record<string, Specialist> = {
  Website: {
    tool: "Playwright + PageSpeed",
    focus: "Review mobile navigation, accessibility, links and checkout",
    inspect: (c) => [
      speed(false),
      [
        "CTA",
        local(c) ? "Order button below fold" : "Product CTA hidden on mobile",
        "Customers may miss the next step",
        "CTA at 980 px on 800 px viewport",
        "Pin the primary action above the fold",
        "Design",
        5,
        4,
        5,
        1,
        4,
        "sales|conversion|lead",
      ],
    ],
  },
  SEO: {
    tool: "Crawler + schema validator",
    focus: "Inspect metadata, indexing, internal links and schema",
    inspect: (c) => [
      speed(true),
      local(c)
        ? [
            "LOCAL",
            "Location pages lack local schema",
            "Nearby customers may struggle to find branches",
            "0 LocalBusiness entries",
            "Add verified opening hours and location markup",
            "SEO",
            5,
            5,
            4,
            2,
            5,
            "local",
          ]
        : [
            "META",
            "Duplicate category descriptions",
            "Search snippets may obscure product differences",
            "3 matching descriptions",
            "Write distinct category snippets around " +
              (c.keywords || "buyer intent"),
            "SEO",
            4,
            3,
            3,
            2,
            4,
            "traffic|conversion",
          ],
    ],
  },
  "Social Media": {
    tool: "Profile parser",
    focus: "Check profile consistency, publishing patterns and purchase links",
    inspect: (c) => [
      [
        "BIO",
        "Profile lacks a direct campaign link",
        "Extra navigation can lose interested visitors",
        "Generic bio destination",
        "Link the bio to a dedicated " +
          (local(c) ? "cake ordering" : "campaign") +
          " page",
        "Social",
        3,
        3,
        3,
        1,
        c.instagram ? 4 : 2,
        "social|awareness",
      ],
    ],
  },
  Competitor: {
    tool: "Search + comparison parser",
    focus: "Compare positioning, content gaps and calls to action",
    inspect: (c) => [
      [
        "GAP",
        local(c)
          ? "Delivery promise hard to compare"
          : "Comparison guide absent",
        "Shoppers may leave to compare options",
        "Peer template includes comparison at entry",
        "Test a " +
          (local(c) ? "delivery zone guide" : "side-by-side feature table"),
        "Strategy",
        4,
        3,
        4,
        4,
        2,
        "competitor|awareness",
      ],
    ],
  },
  Advertising: {
    tool: "Authorised export parser",
    focus: "Review campaign structure, budget controls and tracking",
    inspect: () => [
      [
        "TRACK",
        "Inconsistent campaign labels",
        "Attribution may fragment",
        "Two UTM naming patterns",
        "Standardise tracking labels",
        "Paid media",
        4,
        3,
        4,
        2,
        4,
        "sales|conversion|lead",
      ],
    ],
  },
};
export const planner: Planner = {
  generate: (c) => ({
    version: 1,
    time: new Date().toISOString(),
    instructions: Object.fromEntries(
      names
        .filter((n) => c.scope.split("|").includes(n))
        .map((n) => [
          n,
          agents[n].focus +
            ". " +
            (local(c)
              ? "Trace local discovery to mobile ordering"
              : c.model === "B2B"
                ? "Trace service discovery to enquiry"
                : "Trace category comparison to checkout") +
            " for " +
            (c.audience || c.industry) +
            " in " +
            (c.location || c.country || "target market") +
            ". Focus on " +
            c.primary +
            " (" +
            c.goals.split("|").join(", ") +
            "). " +
            (c.context || "") +
            " " +
            (c.notes || "") +
            (c.exclude ? " Exclude " + c.exclude : ""),
        ]),
    ),
  }),
};
export const weights = {
  impact: 25,
  severity: 20,
  alignment: 20,
  outcome: 15,
  confidence: 10,
  ease: 10,
};
export function rank(f: Finding) {
  const values = { ...f, ease: 6 - f.effort };
  f.score =
    Object.entries(weights).reduce(
      (s, [k, w]) => s + values[k as keyof typeof weights] * w,
      0,
    ) / 5;
  f.priority =
    f.score >= 85
      ? "Critical"
      : f.score >= 70
        ? "High"
        : f.score >= 50
          ? "Medium"
          : "Low";
  if (f.impact >= 4 && f.confidence <= 2) f.review = "Validate weak evidence";
  return f;
}
export function inspect(a: Audit, t: Task, time: string) {
  const c = a.c,
    source = t.name,
    tool = agents[source].tool;
  return agents[source]
    .inspect(c)
    .map(
      ([
        code,
        title,
        description,
        data,
        action,
        department,
        impact,
        severity,
        outcome,
        effort,
        confidence,
        match,
      ]) => {
        const id = a.id + "-" + source + "-" + code,
          asset =
            source === "Social Media"
              ? c.instagram || "Profile template"
              : source === "Advertising"
                ? "Campaign template"
                : c.url;
        return rank({
          id,
          client: c.id,
          audit: a.id,
          sources: [source],
          originals: [id],
          code,
          title,
          description,
          asset,
          evidence: [
            {
              id: "E-" + id,
              client: c.id,
              audit: a.id,
              source,
              tool,
              asset,
              observation: title,
              data,
              time,
              type: "Sample observation",
              synthetic: true,
            },
          ],
          severity,
          impact,
          alignment: new RegExp(match, "i").test(c.primary) ? 5 : 2,
          outcome,
          effort,
          confidence,
          action,
          department,
          score: 0,
          priority: "",
          time,
          synthetic: true,
          review: source === "Competitor" ? "Verify peer comparison" : "",
        });
      },
    );
}
export function consolidate(a: Audit) {
  const map = new Map<string, Finding>();
  for (const f of a.tasks.flatMap((t) => t.results)) {
    if (
      f.client !== a.c.id ||
      f.audit !== a.id ||
      !f.evidence.length ||
      !f.evidence.every(
        (e) =>
          e.audit === a.id &&
          e.client === a.c.id &&
          e.id &&
          f.sources.includes(e.source),
      )
    )
      continue;
    const key = JSON.stringify([canonical(f.asset), f.code]),
      old = map.get(key);
    if (!old) {
      map.set(key, structuredClone(f));
      continue;
    }
    if (old.action !== f.action || old.severity !== f.severity)
      old.review = "Resolve conflicting actions or severity";
    if (old.action !== f.action) old.action += " / " + f.action;
    old.severity = Math.max(old.severity, f.severity);
    old.description += " • " + f.description;
    old.evidence.push(...f.evidence);
    old.sources.push(...f.sources);
    old.originals.push(f.id);
    old.confidence = Math.min(5, Math.min(old.confidence, f.confidence) + 1);
    rank(old);
  }
  return [...map.values()].sort(
    (a, b) => b.score - a.score || a.id.localeCompare(b.id),
  );
}
