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
  const page = await (await browser.newContext({ viewport })).newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`${name}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(base, { waitUntil: "networkidle" });
  check(await page.locator(".step").nth(3).isDisabled(), `${name}: later steps locked until a programme is chosen`);
  await page.locator(".hero").getByRole("button", { name: /Explore the Programmes/ }).click();
  await page.locator(".stage-card").nth(0).click();
  check((await page.locator(".prog-card .prog-subject").allTextContents()).join() === "GCSE Mathematics", `${name}: GCSE shows only GCSE Maths`);
  await page.locator(".step").nth(1).click();
  await page.locator(".stage-card").nth(1).click();
  check((await page.locator(".prog-card .prog-subject").allTextContents()).join() === "A-level Mathematics,A-level Chemistry", `${name}: A-level shows A-level programmes`);
  await page.locator(".prog-card").nth(1).getByRole("button").click();
  check(await page.locator(".register-panel .btn-accent").isVisible(), `${name}: Register visible on programme overview`);
  check((await page.locator(".review").count()) > 0, `${name}: Chemistry reviews shown`);
  await page.screenshot({ path: `${out}/${name}-overview.jpg`, type: "jpeg", quality: 70 });
  await page.locator(".actionbar .btn-primary").click();
  await page.getByRole("button", { name: /April/ }).click();
  check(await page.locator(".tl-item.is-open .tl-month").textContent() === "April", `${name}: pathway month expands`);
  await page.locator(".actionbar .btn-primary").click();
  await page.locator(".actionbar .btn-primary").click();
  check((await page.locator(".price-amount strong").textContent()) === "£22", `${name}: Chemistry price £22`);

  await page.locator(".actionbar-register").click();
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
