// End-to-end parent journey on phone and desktop sizes.
// Usage: BASE_URL=http://localhost:3000 CHROME_PATH=/path/to/chrome node tests/journey.mjs
import { chromium } from "playwright-core";
const base = process.env.BASE_URL || "http://localhost:3000";
const out = process.env.SHOTS_DIR || "tests/screenshots";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const errors = [];
let failed = 0;
const check = (ok, msg) => { console.log(ok ? "PASS" : "FAIL", msg); if (!ok) failed++; };
const pill = (page, t) => page.locator(".pill", { hasText: new RegExp("^" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$") }).click();

async function run(name, viewport) {
  const ctx = await browser.newContext({ viewport });
  // Stand in for Calendly's widget script (not reachable in test environments): buttons then use the plain link.
  await ctx.route("https://assets.calendly.com/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`${name}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(base, { waitUntil: "networkidle" });
  check(await page.locator(".step").nth(3).isDisabled(), `${name}: later steps locked until a programme is chosen`);
  check((await page.locator(".hero h1").textContent()) === "Helping A-Level Chemistry Students Reach A/A* Potential", `${name}: homepage hero features Chemistry`);
  check(/calendly\.com/.test(await page.locator(".hero a[data-cta=consultation]").getAttribute("href")), `${name}: hero consultation button goes to Calendly`);
  check((await page.locator(".hero a[href='/a-level-chemistry']").count()) === 1, `${name}: hero links to Chemistry page`);
  await page.locator(".hero").getByRole("button", { name: /See all programmes/ }).click();
  await page.locator(".stage-card").nth(0).click();
  check((await page.locator(".prog-card .prog-subject").allTextContents()).join() === "GCSE Mathematics", `${name}: GCSE shows only GCSE Maths`);
  await page.locator(".step").nth(1).click();
  await page.locator(".stage-card").nth(1).click();
  check((await page.locator(".prog-card .prog-subject").allTextContents()).join() === "A-level Mathematics,A-level Chemistry", `${name}: A-level shows A-level programmes`);
  await page.locator(".prog-card").nth(1).getByRole("button").click();
  check(/calendly\.com/.test(await page.locator(".register-panel a[data-cta=consultation]").getAttribute("href")), `${name}: Chemistry overview leads with consultation`);
  check(!(await page.locator(".register-panel").innerText()).includes("£"), `${name}: no Chemistry price shown`);
  check((await page.locator(".review").count()) > 0, `${name}: Chemistry reviews shown`);
  await page.screenshot({ path: `${out}/${name}-overview.jpg`, type: "jpeg", quality: 70 });
  await page.locator(".actionbar .btn-primary").click();
  await page.getByRole("button", { name: /April/ }).click();
  check(await page.locator(".tl-item.is-open .tl-month").textContent() === "April", `${name}: pathway month expands`);
  await page.locator(".actionbar .btn-primary").click();
  await page.locator(".actionbar .btn-primary").click();
  check((await page.locator(".price-amount strong").textContent()) === "Fees discussed at your free consultation", `${name}: Chemistry fees not shown`);
  check(/calendly\.com/.test(await page.locator(".actionbar-register").getAttribute("href")), `${name}: Chemistry action bar books consultation`);

  await page.locator(".step").nth(3).click();
  await page.locator(".register-panel").getByRole("button", { name: "Register your interest" }).click();
  await page.waitForSelector(".modal");
  check((await page.locator(".selected-prog span").textContent()) === "A-level Chemistry A/A* Programme", `${name}: programme pre-filled`);
  await page.locator(".modal").getByRole("button", { name: "Continue" }).click();
  check((await page.locator(".err").count()) === 4, `${name}: empty step 1 shows 4 errors`);
  await page.fill("#f-parentName", "Test Parent");
  await page.fill("#f-parentEmail", "parent@example.com");
  await page.fill("#f-parentPhone", "07700 900123");
  await pill(page, "Telephone");
  await page.locator(".modal").getByRole("button", { name: "Continue" }).click();
  await page.fill("#f-studentName", "Test Student");
  await page.selectOption("#f-yearGroup", "Year 12");
  await page.selectOption("#f-workingGrade", "B");
  await page.selectOption("#f-examBoard", "AQA");
  await page.locator(".modal").getByRole("button", { name: "Continue" }).click();
  await pill(page, "Organic Chemistry");
  await page.locator(".modal").getByRole("button", { name: "Continue" }).click();
  await pill(page, "Tuesday");
  await pill(page, "Early evening");
  await pill(page, "Yes, we are interested.");
  await page.locator(".modal").getByRole("button", { name: "Back", exact: true }).click();
  await page.locator(".modal").getByRole("button", { name: "Back", exact: true }).click();
  check((await page.inputValue("#f-studentName")) === "Test Student", `${name}: answers kept when going back`);
  for (let i = 0; i < 3; i++) await page.locator(".modal").getByRole("button", { name: "Continue" }).click();
  check(!(await page.isChecked("#f-consentMarketing")), `${name}: marketing consent not pre-ticked`);
  await page.check("#f-consentOnBehalf");
  await page.check("#f-consentPrivacy");
  await page.evaluate(() => { const b = [...document.querySelectorAll(".modal-actions button")].pop(); b.click(); b.click(); });
  await page.waitForSelector(".confirm", { timeout: 10000 });
  check((await page.locator(".confirm h2").textContent()) === "Thank you for registering your interest.", `${name}: confirmation shown`);
  check(!/parent@example|Test/.test(page.url()), `${name}: no personal data in URL`);
}

await run("mobile", { width: 390, height: 844 });
await run("desktop", { width: 1366, height: 860 });
check(errors.length === 0, `no browser console errors ${errors.length ? JSON.stringify(errors) : ""}`);
await browser.close();
process.exit(failed ? 1 : 0);
