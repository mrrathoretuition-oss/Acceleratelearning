"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { registrationStatuses, type RegistrationStatus } from "@/config/site";
import { checkPassword, createSession, destroySession, isAdmin } from "@/lib/admin-auth";
import { getStore } from "@/lib/store";

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { error: "Incorrect password." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin");
}

export async function updateStatus(formData: FormData) {
  if (!(await isAdmin())) throw new Error("Not authorised");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as RegistrationStatus;
  if (!id || !registrationStatuses.includes(status)) throw new Error("Invalid update");
  const store = getStore();
  if (!store) throw new Error("Storage not configured");
  await store.updateStatus(id, status);
  revalidatePath("/admin");
}
