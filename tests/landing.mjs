// A-Level Chemistry landing page: content, booking links, UTM pass-through, mobile sticky button.
// Usage: BASE_URL=http://localhost:3000 CHROME_PATH=/path/to/chrome node tests/landing.mjs
import { chromium } from "playwright-core";
const base = process.env.BASE_URL || "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let failed = 0;
const errors = [];
const check = (ok, msg) => { console.log(ok ? "PASS" : "FAIL", msg); if (!ok) failed++; };

for (const [name, viewport] of [["mobile", { width: 390, height: 844 }], ["desktop", { width: 1366, height: 860 }]]) {
  const ctx = await browser.newContext({ viewport });
  // Calendly's script is blocked here on purpose, so buttons use the plain-link fallback.
  await ctx.route("https://assets.calendly.com/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  let calendlyUrl = "";
  await ctx.route("https://calendly.com/**", (r) => { calendlyUrl = r.request().url(); return r.fulfill({ status: 200, contentType: "text/html", body: "<p>Calendly stand-in</p>" }); });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  const res = await page.goto(`${base}/a-level-chemistry?utm_source=meta&utm_medium=paid_social&utm_campaign=chem_jan`, { waitUntil: "networkidle" });
  check(res.status() === 200, `${name}: /a-level-chemistry loads`);
  check((await page.locator("h1").textContent()) === "Helping A-Level Chemistry Students Reach A/A* Potential", `${name}: hero headline`);
  const text = await page.locator("main").innerText();
  check(!text.includes("£"), `${name}: no price shown`);
  check(text.includes("AQA") && text.includes("OCR A"), `${name}: AQA and OCR A shown`);
  check(!/Edexcel|Salters|WJEC/.test(text), `${name}: no unsupported exam boards`);
  check(/60-minute/.test(text) && /eight|8 per group/i.test(text), `${name}: 60-minute lessons and group size shown`);
  check(/doesn.t guarantee a place/.test(text), `${name}: consultation does not guarantee a place`);
  check(!/Chemistry (lesson|session)/i.test(await page.locator(".lp-hero-photo figcaption").innerText()), `${name}: photo not captioned as a Chemistry lesson`);
  for (const id of ["programme", "founder", "results", "faq"]) check((await page.locator(`#${id}`).count()) === 1, `${name}: section #${id}`);
  check((await page.locator(".lp-faq details").count()) >= 7, `${name}: FAQs present`);
  const hrefs = await page.locator("a[data-cta=consultation]").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  check(hrefs.length >= 6 && hrefs.every((h) => h === "https://calendly.com/accelerate-learning-info/learn"), `${name}: ${hrefs.length} consultation buttons all go to Calendly`);
  check((await page.locator(".review").count()) > 0 && (await page.locator(".result").count()) > 0, `${name}: reviews and results shown`);
  // Clicking without Calendly loaded opens Calendly in a new tab, with UTM tags passed on.
  const [popup] = await Promise.all([ctx.waitForEvent("page"), page.locator(".lp-hero a[data-cta=consultation]").click()]);
  await popup.waitForLoadState().catch(() => {});
  const url = calendlyUrl || popup.url();
  await popup.close();
  check(url.startsWith("https://calendly.com/accelerate-learning-info/learn") && url.includes("utm_source=meta") && url.includes("utm_campaign=chem_jan"), `${name}: Calendly opened with UTM tags`);
  check((await page.locator(".consent").count()) === 0, `${name}: no cookie banner when no tracking IDs are set`);
  check((await page.locator(".booked-toast").count()) === 0, `${name}: click alone is not shown as a booking`);
  if (name === "mobile") {
    check(!(await page.locator(".lp-sticky").evaluate((el) => el.classList.contains("is-on"))), "mobile: sticky button hidden at top");
    await page.locator("#programme").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    check(await page.locator(".lp-sticky").evaluate((el) => el.classList.contains("is-on")), "mobile: sticky button appears after scrolling");
  }
  await ctx.close();
}
// Existing routes still work.
const page = await browser.newPage();
for (const path of ["/", "/privacy", "/admin"]) {
  const r = await page.goto(base + path);
  check(r.status() === 200, `route ${path} still works`);
}
check(errors.length === 0, `no page errors ${errors.length ? JSON.stringify(errors) : ""}`);
await browser.close();
process.exit(failed ? 1 : 0);
