import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 980 } });
  p.setDefaultTimeout(35000);
  p.on("pageerror", (e) => console.error(e));
  p.on("dialog", (d) => d.accept());
  const button = (name) =>
    console.log(name) ||
    p.getByRole("button", { name, exact: true }).first().click();
  const visible = (text) =>
    console.log(text) || p.getByText(text, { exact: true }).first().waitFor();
  await p.goto("http://localhost:3000/");
  await visible("Recent audits");
  await p.waitForTimeout(1800);
  await p.screenshot({ path: "../docs/dashboard.png" });
  for (const n of [
    "Clients",
    "Audit History",
    "Reports",
    "Settings",
    "Dashboard",
  ])
    await button(n);
  await button("Clients");
  await button("Create client");
  for (const [k, v] of Object.entries({
    name: "Trial",
    industry: "Retail",
    url: "invalid",
  }))
    await p.locator("[name=" + k + "]").fill(v);
  await button("Save client");
  await visible("Enter an HTTP or HTTPS URL without credentials");
  await p.locator("[name=url]").fill("https://trial.example");
  await button("Save client");
  await visible("Client profile");
  console.log("Client validation and navigation passed");
  async function plan(name) {
    await button("New Audit");
    await button(name);
    await button("Next");
    await button("Save draft");
    await p.reload();
    await p.locator("select[name=primary]").waitFor();
    for (let i = 0; i < 3; i++) await button("Next");
    await button("Generate Audit Plan");
    await visible("Approve plan");
  }
  await plan("Theobroma");
  await button("Approve plan");
  await button("Edit plan");
  await p.locator("textarea").first().fill("Review mobile checkout");
  await button("Save new version");
  await visible("Audit plan · v2");
  await button("Approve and Start Audit");
  await visible("Live execution");
  await p.waitForTimeout(2500);
  await p.reload();
  await visible("Open report");
  await button("Open report");
  await visible("Complete");
  await p.getByLabel("priority", { exact: true }).selectOption("Critical");
  await button("View Evidence");
  await visible("Synthetic evidence");
  assert.equal(await p.locator("dialog section").count(), 2);
  await button("Close");
  await button("Which findings were merged?");
  await p.locator("button").filter({ hasText: "↗ Homepage" }).first().click();
  await button("Close");
  await p.evaluate(() => {
    window.print = () => (document.title = "Print triggered");
  });
  await button("Export PDF");
  assert.equal(await p.title(), "Print triggered");
  await p.pdf({ path: "/tmp/audit.pdf", format: "A4" });
  console.log("Versioning, refresh, report, evidence, chat and print passed");
  await plan("boAt");
  await p
    .getByLabel("Failure simulation")
    .selectOption("Persistent social failure");
  await button("Approve and Start Audit");
  await visible("Partial");
  await button("Open report");
  await visible("Partial");
  await button("View execution, request access or retry →");
  await button("Retry Failed Specialists");
  await visible("Complete");
  await button("Open report");
  await p.getByLabel("Report version").waitFor();
  console.log("Failure and recovery passed");
  await plan("Theobroma");
  await button("Simulate missing advertising access");
  await button("Approve and Start Audit");
  await button("Request Access");
  await visible("Open report");
  await button("Open report");
  await visible("Awaiting Additional Information");
  await p.setViewportSize({ width: 390, height: 844 });
  await button("Menu");
  await button("Settings");
  await button("Reset Demo Data");
  await visible("Recent audits");
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  console.log("Missing access, reset, mobile passed");
} finally {
  await browser.close();
}
