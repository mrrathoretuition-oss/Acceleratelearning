import "server-only";
import { site } from "@/config/site";
import type { StoredRegistration } from "@/lib/store";

/**
 * Transactional email via Resend's HTTP API (https://resend.com).
 * Configure RESEND_API_KEY, EMAIL_FROM and ADMIN_NOTIFICATION_EMAIL.
 * If they are missing, sending is skipped and the registration is flagged
 * in the admin view: the registration itself is never lost.
 */

const BRAND = { slate: "#414C5E", teal: "#42B7AE", blueSlate: "#415A70", bg: "#F5F7F8" };

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

function layout(title: string, body: string) {
  const siteUrl = process.env.SITE_URL?.replace(/\/$/, "");
  const logo = siteUrl
    ? `<img src="${siteUrl}${site.provider.logo}" alt="${esc(site.provider.logoAlt)}" width="96" style="display:block;margin:0 auto 8px" />`
    : `<div style="font-weight:700;color:${BRAND.slate};font-size:18px;text-align:center">${esc(site.provider.name)}</div>`;
  return `<!doctype html><html><body style="margin:0;background:${BRAND.bg};font-family:Arial,Helvetica,sans-serif;color:${BRAND.slate}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:12px;border-top:4px solid ${BRAND.teal}" cellpadding="0" cellspacing="0">
<tr><td style="padding:28px 28px 8px">${logo}
<p style="text-align:center;font-size:12px;color:${BRAND.blueSlate};margin:0 0 20px">${esc(site.programmeTitle)} · ${esc(site.period)}</p>
<h1 style="font-size:20px;margin:0 0 16px;color:${BRAND.slate}">${esc(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:16px 28px 28px;font-size:12px;color:#6b7684">${esc(site.provider.name)}</td></tr>
</table></td></tr></table></body></html>`;
}

function row(label: string, value: string) {
  return `<tr><td style="padding:6px 12px 6px 0;color:#6b7684;font-size:13px;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="padding:6px 0;font-size:14px">${esc(value || "—")}</td></tr>`;
}

export function parentConfirmationEmail(r: StoredRegistration) {
  const firstName = r.parent_name.split(" ")[0];
  const body = `
<p style="font-size:15px;line-height:1.6">Dear ${esc(firstName)},</p>
<p style="font-size:15px;line-height:1.6">Thank you for registering your interest in Accelerate Learning's Specialist Academic Programmes on behalf of ${esc(r.student_name)}.</p>
<table role="presentation" style="width:100%;background:${BRAND.bg};border-radius:8px;padding:12px;margin:8px 0 16px">
${row("Programme", r.programme_title)}${row("Dates", site.period)}${row("Weekly price", r.price_per_week == null ? "To be discussed at the consultation" : `£${r.price_per_week} per week`)}
</table>
<h2 style="font-size:16px;margin:16px 0 8px">What happens next</h2>
<p style="font-size:15px;line-height:1.6">We will review your registration and contact you by ${esc(r.contact_method.toLowerCase())} to discuss your child's academic starting point, programme suitability and available teaching groups.</p>
<p style="font-size:15px;line-height:1.6">The next steps may include an initial baseline assessment and confirmation of the appropriate group and timetable.</p>
<p style="font-size:15px;line-height:1.6">If you have any questions in the meantime, contact us at ${esc(site.contact.email)} or ${esc(site.contact.phone)}${site.links.bookingUrl ? `, or <a href="${site.links.bookingUrl}" style="color:${BRAND.teal}">book a call</a>` : ""}.</p>
<p style="font-size:14px;line-height:1.6;color:#6b7684">Please note that registering your interest does not guarantee a place and is not confirmed enrolment. No payment is required at this stage.</p>`;
  return {
    subject: `Your registration of interest: ${r.programme_title}`,
    html: layout("Thank you for registering your interest.", body),
  };
}

export function adminNotificationEmail(r: StoredRegistration) {
  const adminUrl = process.env.SITE_URL ? `${process.env.SITE_URL.replace(/\/$/, "")}/admin` : null;
  const body = `
<p style="font-size:15px">A new registration of interest has been submitted.</p>
<table role="presentation" style="width:100%">
${row("Programme", r.programme_title)}
${row("Parent", r.parent_name)}${row("Email", r.parent_email)}${row("Telephone", r.parent_phone)}${row("Prefers", r.contact_method)}
${row("Student", r.student_name)}${row("Year", r.year_group)}${row("Working grade", r.working_grade)}${row("Exam board", r.exam_board)}${row("School", r.school)}
${row("Support areas", r.support_areas.join(", "))}${row("Comments", r.comments)}
${row("Days", r.preferred_days.join(", "))}${row("Times", r.preferred_times.join(", "))}${row("Interest", r.interest_level)}
${row("Marketing consent", r.consent_marketing ? "Yes" : "No")}
</table>
${adminUrl ? `<p style="margin-top:20px"><a href="${adminUrl}" style="background:${BRAND.teal};color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:600">Open registrations</a></p>` : ""}`;
  return {
    subject: `New registration: ${r.programme_title}`,
    html: layout("New registration of interest", body),
  };
}

export async function sendEmail(to: string, msg: { subject: string; html: string }, replyTo?: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error("Email is not configured");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject: msg.subject, html: msg.html, reply_to: replyTo }),
  });
  if (!res.ok) throw new Error(`Email provider returned status ${res.status}`);
}
