import { z } from "zod";
import type { Intake, Client } from "../types";
export const names = [
    "Website",
    "SEO",
    "Social Media",
    "Competitor",
    "Advertising",
  ],
  access = ["Not Applicable", "Available", "Awaiting Access", "Unavailable"];
export const goals = [
  "Increase online sales",
  "Improve local SEO",
  "Increase website traffic",
  "Generate qualified leads",
  "Improve brand awareness",
  "Improve conversion rates",
  "Improve social media engagement",
  "Understand competitor positioning",
];
export const steps = [
  "Business information",
  "Business objectives",
  "Digital presence",
  "Audit preferences",
  "Review & submit",
];
export const fields = [
  {
    name: "Company name",
    url: "Website URL",
    industry: "Industry",
    description: "Business description",
    country: "Country",
    location: "Target location",
    model: "Business model",
    manager: "Account manager",
    audience: "Target audience",
  },
  { custom: "Custom objective", context: "Additional business context" },
  {
    instagram: "Instagram URL",
    facebook: "Facebook URL",
    linkedin: "LinkedIn URL",
    youtube: "YouTube URL",
    competitors: "Competitor websites (comma separated)",
    keywords: "Target keywords",
    ads: "Advertising access",
    analytics: "Analytics access",
    console: "Search Console access",
  },
  {
    priority: "Audit priority",
    notes: "Specialist instructions",
    exclude: "Excluded areas (details within scope)",
    deadline: "Deadline",
    budget: "Estimated budget (USD)",
  },
] as Record<string, string>[];
export const blank: Intake = {
  manager: "Maya Patel",
  scope: names.slice(0, 4).join("|"),
  priority: "Standard",
  ads: access[0],
  analytics: access[0],
  console: access[0],
};
export const samples: Client[] = [
  "Theobroma",
  "boAt",
  "Northstar Studio",
  "Terra Living",
  "Bloomwell",
  "Atlas Supply",
].map((name, i) => ({
  ...blank,
  id: String(i + 1),
  name,
  url:
    "https://" +
    (["theobroma.in", "www.boat-lifestyle.com"][i] || "brand" + i + ".example"),
  industry: [
    "Bakery",
    "Consumer electronics",
    "Design",
    "Home decor",
    "Wellness",
    "Retail",
  ][i],
  model: i === 2 ? "B2B" : "D2C",
  country: "India",
  location: i ? "India" : "Mumbai",
  description: i
    ? "Digital storefront and product discovery"
    : "Local cake delivery",
  audience: i ? "Online shoppers" : "Local cake buyers",
  goals: i ? goals[5] + "|" + goals[7] : goals.slice(0, 2).join("|"),
  primary: i ? goals[5] : goals[0],
  keywords: i ? "product comparison" : "cakes near me",
  instagram: "https://instagram.com/example" + i,
  competitors: "https://peer" + i + ".example",
  analytics: "Available",
  console: "Available",
}));
export function canonical(s: string) {
  try {
    let u = new URL(s);
    u.hash = "";
    for (const k of [...u.searchParams.keys()])
      if (/^(utm_.*|fbclid|gclid)$/i.test(k)) u.searchParams.delete(k);
    u.searchParams.sort();
    return u.origin + u.pathname.replace(/\/$/, "") + u.search;
  } catch {
    return s.trim();
  }
}
export function validate(c: Intake, i: number) {
  const errors: Record<string, string> = {};
  for (const k of [
    ["name", "url", "industry", "manager"],
    ["primary"],
    [],
    ["scope"],
  ][i] || [])
    if (!z.string().trim().min(1).safeParse(c[k]).success)
      errors[k] = "Required";
  const seen = new Set();
  for (const k of i === 0
    ? ["url"]
    : i === 2
      ? ["instagram", "facebook", "linkedin", "youtube", "competitors"]
      : []) {
    for (const s of (c[k] || "")
      .split(k === "competitors" ? "," : "\n")
      .map((x) => x.trim())
      .filter(Boolean)) {
      if (
        !z.url({ protocol: /^https?$/ }).safeParse(s).success ||
        !/^https?:\/\//i.test(s) ||
        new URL(s).username ||
        new URL(s).password
      )
        errors[k] = "Enter an HTTP or HTTPS URL without credentials";
      if (k === "competitors") {
        if (seen.has(canonical(s))) errors[k] = "Duplicate competitor URL";
        seen.add(canonical(s));
      }
    }
  }
  if (
    i === 1 &&
    (!c.goals?.split("|").includes(c.primary) ||
      ![...goals, c.custom].includes(c.primary))
  )
    errors.primary = "Choose an active objective";
  if (
    i === 3 &&
    c.deadline &&
    (!z.iso.date().safeParse(c.deadline).success ||
      c.deadline < new Date().toISOString().slice(0, 10))
  )
    errors.deadline = "Choose today or later";
  if (i === 3 && c.budget && !(Number(c.budget) >= 0))
    errors.budget = "Use a positive amount";
  return errors;
}
export const missing = (c: Intake) => [
  ...["ads", "analytics", "console"]
    .filter(
      (k) =>
        c[k] !== "Available" &&
        (k !== "ads" || c.scope.includes("Advertising")),
    )
    .map((k) => fields[2][k] + " • " + c[k]),
  ...[
    "competitors",
    "instagram",
    "facebook",
    "linkedin",
    "youtube",
    "audience",
    "location",
  ]
    .filter((k) => !c[k])
    .map((k) => "Missing " + (fields[2][k] || fields[0][k])),
];
