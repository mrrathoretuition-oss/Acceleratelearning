import "server-only";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { RegistrationStatus } from "@/config/site";

/** One row of the `registrations` table (see supabase/schema.sql). */
export type StoredRegistration = {
  id: string;
  created_at: string;
  updated_at: string;
  submission_key: string;
  programme_id: string;
  programme_title: string;
  price_per_week: number | null;
  parent_name: string;
  parent_email: string;
  parent_phone: string;
  contact_method: string;
  student_name: string;
  year_group: string;
  working_grade: string;
  exam_board: string;
  school: string;
  support_areas: string[];
  comments: string;
  preferred_days: string[];
  preferred_times: string[];
  interest_level: string;
  consent_on_behalf: boolean;
  consent_privacy: boolean;
  consent_marketing: boolean;
  consent_recorded_at: string;
  privacy_policy_url: string | null;
  status: RegistrationStatus;
  admin_notified_at: string | null;
  parent_confirmed_at: string | null;
  notification_error: string | null;
};

export type NewRegistration = Omit<
  StoredRegistration,
  "id" | "created_at" | "updated_at" | "status" | "admin_notified_at" | "parent_confirmed_at" | "notification_error"
>;

export type NotificationUpdate = Partial<
  Pick<StoredRegistration, "admin_notified_at" | "parent_confirmed_at" | "notification_error">
>;

export interface RegistrationStore {
  readonly kind: "supabase" | "file";
  /** Inserts a registration. Re-submitting the same submission_key returns the original row. */
  create(data: NewRegistration): Promise<{ record: StoredRegistration; duplicate: boolean }>;
  list(filter?: { programmeId?: string; status?: string }): Promise<StoredRegistration[]>;
  get(id: string): Promise<StoredRegistration | null>;
  updateStatus(id: string, status: RegistrationStatus): Promise<void>;
  updateNotifications(id: string, update: NotificationUpdate): Promise<void>;
}

export class StoreNotConfiguredError extends Error {
  constructor() {
    super("Registration storage is not configured.");
  }
}

/* ------------------------------------------------------------------ */
/* Supabase (PostgREST) driver. Uses the service-role key, server-side */
/* only. Row level security keeps the table closed to the public.      */
/* ------------------------------------------------------------------ */

class SupabaseStore implements RegistrationStore {
  readonly kind = "supabase" as const;
  constructor(private url: string, private key: string) {}

  private async req(pathAndQuery: string, init: RequestInit = {}) {
    const res = await fetch(`${this.url}/rest/v1/${pathAndQuery}`, {
      ...init,
      cache: "no-store",
      headers: {
        apikey: this.key,
        Authorization: `Bearer ${this.key}`,
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
    });
    return res;
  }

  async create(data: NewRegistration) {
    const res = await this.req("registrations", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(data),
    });
    if (res.status === 409) {
      const existing = await this.req(
        `registrations?submission_key=eq.${encodeURIComponent(data.submission_key)}&select=*`,
      );
      const rows = (await existing.json()) as StoredRegistration[];
      if (rows[0]) return { record: rows[0], duplicate: true };
    }
    if (!res.ok) throw new Error(`Supabase insert failed with status ${res.status}`);
    const rows = (await res.json()) as StoredRegistration[];
    return { record: rows[0], duplicate: false };
  }

  async list(filter: { programmeId?: string; status?: string } = {}) {
    const q = new URLSearchParams({ select: "*", order: "created_at.desc" });
    if (filter.programmeId) q.set("programme_id", `eq.${filter.programmeId}`);
    if (filter.status) q.set("status", `eq.${filter.status}`);
    const res = await this.req(`registrations?${q.toString()}`);
    if (!res.ok) throw new Error(`Supabase list failed with status ${res.status}`);
    return (await res.json()) as StoredRegistration[];
  }

  async get(id: string) {
    const res = await this.req(`registrations?id=eq.${encodeURIComponent(id)}&select=*`);
    if (!res.ok) throw new Error(`Supabase get failed with status ${res.status}`);
    const rows = (await res.json()) as StoredRegistration[];
    return rows[0] ?? null;
  }

  private async patch(id: string, body: object) {
    const res = await this.req(`registrations?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ ...body, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`Supabase update failed with status ${res.status}`);
  }

  updateStatus(id: string, status: RegistrationStatus) {
    return this.patch(id, { status });
  }
  updateNotifications(id: string, update: NotificationUpdate) {
    return this.patch(id, update);
  }
}

/* ------------------------------------------------------------------ */
/* Local JSON file driver: for demonstrations and testing on one       */
/* machine only. Not for live use (hosting platforms wipe local files).*/
/* ------------------------------------------------------------------ */

class FileStore implements RegistrationStore {
  readonly kind = "file" as const;
  private file = path.join(process.cwd(), ".data", "registrations.json");
  private queue: Promise<unknown> = Promise.resolve();

  private async readAll(): Promise<StoredRegistration[]> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8"));
    } catch {
      return [];
    }
  }
  private async writeAll(rows: StoredRegistration[]) {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    await fs.writeFile(this.file, JSON.stringify(rows, null, 2), { mode: 0o600 });
  }
  private locked<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.queue.then(fn, fn);
    this.queue = next.catch(() => undefined);
    return next;
  }

  create(data: NewRegistration) {
    return this.locked(async () => {
      const rows = await this.readAll();
      const existing = rows.find((r) => r.submission_key === data.submission_key);
      if (existing) return { record: existing, duplicate: true };
      const now = new Date().toISOString();
      const record: StoredRegistration = {
        ...data,
        id: randomUUID(),
        created_at: now,
        updated_at: now,
        status: "New enquiry",
        admin_notified_at: null,
        parent_confirmed_at: null,
        notification_error: null,
      };
      rows.push(record);
      await this.writeAll(rows);
      return { record, duplicate: false };
    });
  }

  async list(filter: { programmeId?: string; status?: string } = {}) {
    const rows = await this.readAll();
    return rows
      .filter((r) => !filter.programmeId || r.programme_id === filter.programmeId)
      .filter((r) => !filter.status || r.status === filter.status)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async get(id: string) {
    return (await this.readAll()).find((r) => r.id === id) ?? null;
  }

  private patch(id: string, body: Partial<StoredRegistration>) {
    return this.locked(async () => {
      const rows = await this.readAll();
      const row = rows.find((r) => r.id === id);
      if (!row) throw new Error("Registration not found");
      Object.assign(row, body, { updated_at: new Date().toISOString() });
      await this.writeAll(rows);
    });
  }
  updateStatus(id: string, status: RegistrationStatus) {
    return this.patch(id, { status });
  }
  updateNotifications(id: string, update: NotificationUpdate) {
    return this.patch(id, update);
  }
}

let cached: RegistrationStore | null | undefined;

/** Returns the configured store, or null if no storage has been set up. */
export function getStore(): RegistrationStore | null {
  if (cached !== undefined) return cached;
  const driver = process.env.STORAGE_DRIVER;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if ((driver === "supabase" || !driver) && url && key) {
    cached = new SupabaseStore(url.replace(/\/$/, ""), key);
  } else if (
    driver === "file" &&
    (process.env.NODE_ENV !== "production" || process.env.ALLOW_FILE_STORAGE_IN_PRODUCTION === "true")
  ) {
    cached = new FileStore();
  } else {
    cached = null;
  }
  return cached;
}
