import { NextResponse } from "next/server";
import { getProgramme } from "@/config/programmes";
import { site } from "@/config/site";
import { registrationSchema } from "@/lib/registration-schema";
import { adminNotificationEmail, emailConfigured, parentConfirmationEmail, sendEmail } from "@/lib/email";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const store = getStore();
  if (!store) {
    return NextResponse.json(
      { ok: false, error: "not_configured", message: "Online registration is not available yet." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    // Return field paths and messages only; never echo the submitted values.
    const fields = parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
    return NextResponse.json({ ok: false, error: "validation", fields }, { status: 400 });
  }
  const d = parsed.data;
  const programme = getProgramme(d.programmeId)!;
  const now = new Date().toISOString();

  let record;
  let duplicate = false;
  try {
    const result = await store.create({
      submission_key: d.submissionKey,
      programme_id: programme.id,
      programme_title: programme.title,
      price_per_week: programme.pricePerWeek, // null when no price is published
      parent_name: d.parentName,
      parent_email: d.parentEmail.toLowerCase(),
      parent_phone: d.parentPhone,
      contact_method: d.contactMethod,
      student_name: d.studentName,
      year_group: d.yearGroup,
      working_grade: d.workingGrade,
      exam_board: d.examBoard,
      school: d.school,
      support_areas: d.supportAreas,
      comments: d.comments,
      preferred_days: d.preferredDays,
      preferred_times: d.preferredTimes,
      interest_level: d.interestLevel,
      consent_on_behalf: d.consentOnBehalf,
      consent_privacy: d.consentPrivacy,
      consent_marketing: d.consentMarketing,
      consent_recorded_at: now,
      privacy_policy_url: site.links.privacyPolicyUrl ?? `/privacy (${site.privacy.lastUpdated})`,
    });
    record = result.record;
    duplicate = result.duplicate;
  } catch (err) {
    console.error("[register] storage failed:", (err as Error).message);
    return NextResponse.json({ ok: false, error: "storage_failed" }, { status: 500 });
  }

  // The registration is saved. Emails are attempted afterwards; any failure is
  // recorded on the registration so it shows up in the admin view.
  if (!duplicate) {
    const errors: string[] = [];
    const update: { admin_notified_at?: string; parent_confirmed_at?: string; notification_error?: string | null } = {};

    if (!emailConfigured()) {
      errors.push("Email not configured: notifications not sent");
    } else {
      const admin = process.env.ADMIN_NOTIFICATION_EMAIL;
      if (admin) {
        try {
          await sendEmail(admin, adminNotificationEmail(record), record.parent_email);
          update.admin_notified_at = new Date().toISOString();
        } catch (e) {
          errors.push(`Admin email failed: ${(e as Error).message}`);
        }
      } else {
        errors.push("ADMIN_NOTIFICATION_EMAIL not set");
      }
      try {
        await sendEmail(record.parent_email, parentConfirmationEmail(record), process.env.EMAIL_REPLY_TO);
        update.parent_confirmed_at = new Date().toISOString();
      } catch (e) {
        errors.push(`Parent email failed: ${(e as Error).message}`);
      }
    }
    update.notification_error = errors.length ? errors.join("; ") : null;
    if (errors.length) console.warn(`[register] ${record.id}: ${update.notification_error}`);
    try {
      await store.updateNotifications(record.id, update);
    } catch (e) {
      console.error(`[register] ${record.id}: could not record notification status:`, (e as Error).message);
    }
  }

  return NextResponse.json({ ok: true, reference: record.id.slice(0, 8).toUpperCase() });
}
