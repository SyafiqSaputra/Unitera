"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/features/shared/form-state";
import { runReview, updateReviewCutoff } from "./review";
import { cutoffCommand, reviewCommand, statusLabels } from "./review-contract";

export async function reviewRegistration(_previous: FormState, form: FormData): Promise<FormState> {
  const parsed = reviewCommand.safeParse({ ...Object.fromEntries(form), eligible: form.get("eligible") === "on" });
  if (!parsed.success) return { error: "Periksa data pemeriksaan." };
  const result = await runReview(parsed.data);
  if (!result.ok) return { error: result.message };
  const { eventId, registrationId } = parsed.data;
  revalidatePath("/");
  revalidatePath("/participant");
  revalidatePath("/participant/ticket");
  revalidatePath("/admin/events/" + eventId + "/registrations");
  revalidatePath("/admin/events/" + eventId + "/registrations/" + registrationId);
  return { message: "Status tersimpan · " + statusLabels[result.data.status] };
}

export async function saveReviewCutoff(_previous: FormState, form: FormData): Promise<FormState> {
  const parsed = cutoffCommand.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Masukkan waktu ISO dan offset yang valid." };
  const result = await updateReviewCutoff(parsed.data);
  if (!result.ok) return { error: result.message };
  revalidatePath("/admin/events/" + parsed.data.eventId + "/registrations");
  return { message: "Batas review disimpan." };
}
