/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { programmes } from "@/config/programmes";
import { registrationStatuses, site } from "@/config/site";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/store";
import { logout, updateStatus } from "./actions";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Registrations | Accelerate Learning", robots: { index: false, follow: false } };

const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ programme?: string; status?: string }> }) {
  if (!adminConfigured()) {
    return (
      <main className="login">
        <img src={site.provider.logo} alt={site.provider.logoAlt} />
        <h1 className="h-sm">Admin view not configured</h1>
        <p className="muted">Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (at least 32 characters) in the server environment.</p>
      </main>
    );
  }

  if (!(await isAdmin())) {
    return (
      <main className="login">
        <img src={site.provider.logo} alt={site.provider.logoAlt} />
        <h1 className="h-sm">Registrations</h1>
        <LoginForm />
      </main>
    );
  }

  const store = getStore();
  const { programme = "", status = "" } = await searchParams;
  const programmeFilter = programmes.some((p) => p.id === programme) ? programme : "";
  const statusFilter = (registrationStatuses as readonly string[]).includes(status) ? status : "";
  const rows = store ? await store.list({ programmeId: programmeFilter || undefined, status: statusFilter || undefined }) : [];

  return (
    <main className="admin">
      <div className="admin-head">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img src={site.provider.logo} alt={site.provider.logoAlt} />
          <div>
            <h1 className="h-sm" style={{ margin: 0 }}>Registrations of interest</h1>
            <span className="admin-count">{site.programmeTitle} · {site.period}</span>
          </div>
        </div>
        <form action={logout}><button className="btn btn-outline btn-sm">Sign out</button></form>
      </div>

      {!store && <p className="notice notice-warn">Registration storage is not configured, so there is nothing to show.</p>}
      {store?.kind === "file" && <p className="notice notice-warn">Demonstration mode: reading from a local file.</p>}

      <form className="admin-filters" method="get">
        <select name="programme" defaultValue={programmeFilter} aria-label="Programme">
          <option value="">All programmes</option>
          {programmes.map((p) => <option key={p.id} value={p.id}>{p.shortTitle}</option>)}
        </select>
        <select name="status" defaultValue={statusFilter} aria-label="Status">
          <option value="">All statuses</option>
          {registrationStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn btn-primary btn-sm">Filter</button>
        <span className="admin-count">{rows.length} registration{rows.length === 1 ? "" : "s"}</span>
      </form>

      {rows.map((r) => (
        <details key={r.id} className="reg">
          <summary>
            <span className="reg-who">{r.student_name} <span className="reg-meta">({r.parent_name})</span></span>
            <span className={`badge ${r.status === "New enquiry" ? "badge-new" : ""}`}>{r.status}</span>
            <span className="reg-meta">
              {r.programme_title} · {r.year_group} · {r.working_grade} · {fmt.format(new Date(r.created_at))}
            </span>
            {r.notification_error ? <span className="badge badge-warn" title={r.notification_error}>Email issue</span> : <span />}
          </summary>
          <div className="reg-body">
            <div>
              <h4>Parent / guardian</h4>
              <dl>
                <dt>Name</dt><dd>{r.parent_name}</dd>
                <dt>Email</dt><dd><a href={`mailto:${r.parent_email}`}>{r.parent_email}</a></dd>
                <dt>Telephone</dt><dd><a href={`tel:${r.parent_phone.replace(/\s/g, "")}`}>{r.parent_phone}</a></dd>
                <dt>Prefers</dt><dd>{r.contact_method}</dd>
                <dt>Interest</dt><dd>{r.interest_level}</dd>
              </dl>
            </div>
            <div>
              <h4>Student</h4>
              <dl>
                <dt>Name</dt><dd>{r.student_name}</dd>
                <dt>Year / working grade</dt><dd>{r.year_group} · {r.working_grade}</dd>
                <dt>Exam board</dt><dd>{r.exam_board}</dd>
                <dt>School</dt><dd>{r.school || "—"}</dd>
                <dt>Wants to develop</dt><dd>{r.support_areas.join(", ")}</dd>
                <dt>Comments</dt><dd style={{ whiteSpace: "pre-wrap" }}>{r.comments || "—"}</dd>
              </dl>
            </div>
            <div>
              <h4>Availability and status</h4>
              <dl>
                <dt>Days</dt><dd>{r.preferred_days.join(", ")}</dd>
                <dt>Times</dt><dd>{r.preferred_times.join(", ")}</dd>
                <dt>Consent</dt>
                <dd>
                  On behalf: {r.consent_on_behalf ? "Yes" : "No"} · Privacy: {r.consent_privacy ? "Yes" : "No"} · Marketing: {r.consent_marketing ? "Yes" : "No"}
                </dd>
                <dt>Emails</dt>
                <dd>
                  Admin: {r.admin_notified_at ? "sent" : "not sent"} · Parent: {r.parent_confirmed_at ? "sent" : "not sent"}
                  {r.notification_error && <><br /><span className="err">{r.notification_error}</span></>}
                </dd>
              </dl>
              <form action={updateStatus} className="status-form">
                <input type="hidden" name="id" value={r.id} />
                <select name="status" defaultValue={r.status} aria-label="Registration status">
                  {registrationStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button className="btn btn-primary btn-sm">Update</button>
              </form>
            </div>
          </div>
        </details>
      ))}
    </main>
  );
}
