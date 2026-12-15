import { chromium } from "playwright-core";
const base = process.env.BASE_URL || "http://localhost:3000";
const ok = (c, m) => console.log(c ? "PASS" : "FAIL", m);
const valid = () => ({
  submissionKey: crypto.randomUUID(), programmeId: "gcse-maths",
  parentName: "A Parent", parentEmail: "a@example.com", parentPhone: "+44 7700 900123", contactMethod: "Email",
  studentName: "A Student", yearGroup: "Year 10", workingGrade: "Grade 5", examBoard: "AQA", school: "",
  supportAreas: ["Algebra and equations"], comments: "", preferredDays: ["Monday"], preferredTimes: ["After school"],
  interestLevel: "I would like to find out more first.", consentOnBehalf: true, consentPrivacy: true, consentMarketing: false, website: "",
});
const post = (b) => fetch(base + "/api/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });

let b = valid(); let r = await post(b); let j = await r.json();
ok(r.status === 200 && j.ok && !JSON.stringify(j).includes("a@example.com"), "valid submission stored, response has no personal data");
r = await post(b); const j2 = await r.json(); ok(j2.reference === j.reference, "same submission key does not create a duplicate");
r = await post({ ...valid(), yearGroup: "Year 12" }); ok(r.status === 400, "A-level year rejected for GCSE programme");
r = await post({ ...valid(), parentEmail: "bad" }); j = await r.json(); ok(r.status === 400 && !JSON.stringify(j).includes('"bad"'), "invalid email rejected without echoing value");
r = await post({ ...valid(), consentPrivacy: false }); ok(r.status === 400, "missing privacy consent rejected");
r = await post({ ...valid(), website: "spam" }); ok(r.status === 400, "honeypot rejects bots");
r = await post({ ...valid(), programmeId: "free-course" }); ok(r.status === 400, "unknown programme rejected");
r = await post({ ...valid(), parentPhone: "12" }); ok(r.status === 400, "invalid phone rejected");
r = await post({ ...valid(), workingGrade: "Grade 3 or below" }); ok(r.status === 200, "low current grade is not a barrier");

// Admin
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await page.goto(base + "/admin");
ok(await page.locator("#pw").count() === 1 && (await page.content()).indexOf("a@example.com") === -1, "admin requires login, no data shown");
await page.fill("#pw", "wrong"); await page.click("button:has-text('Sign in')"); await page.waitForSelector("p.err");
ok(true, "wrong password refused");
await page.waitForTimeout(500); await page.fill("#pw", process.env.ADMIN_PASSWORD); await page.press("#pw", "Enter");
await page.waitForSelector(".reg");
const count = await page.locator(".reg").count(); ok(count >= 3, `admin lists registrations (${count})`);
await page.selectOption("select[name=programme]", "alevel-chemistry"); await page.click("button:has-text('Filter')");
await page.waitForLoadState("networkidle");
const chem = await page.locator(".reg-meta:has-text('Chemistry')").count(); const all = await page.locator(".reg").count();
ok(all > 0 && all === chem, `filter by programme works (${all})`);
await page.locator(".reg").first().locator("summary").click();
await page.screenshot({ path: (process.env.SHOTS_DIR || "tests/screenshots") + "/admin.jpg", type: "jpeg", quality: 70 });
await page.locator(".reg").first().locator("select[name=status]").selectOption("Contacted");
await page.locator(".reg").first().locator("button:has-text('Update')").click();
await page.waitForTimeout(1200);
await page.reload();
ok((await page.locator(".reg").first().locator(".badge").first().textContent()) === "Contacted", "status update persists");
const cookies = await page.context().cookies(); const c = cookies.find(x => x.name === "al_admin");
ok(c && c.httpOnly && c.sameSite === "Strict", "admin cookie is httpOnly + SameSite=Strict");
await browser.close();
