import { z } from "zod";

export const reviewStatus = z.enum(["PENDING", "WAITLISTED", "APPROVED", "REJECTED", "CANCELLED"]);

export const statusLabels: Record<z.infer<typeof reviewStatus>, string> = {
  PENDING: "Menunggu pemeriksaan",
  WAITLISTED: "Daftar tunggu",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
};

export const reviewFilters = z.object({
  search: z.string().trim().max(120).optional(),
  status: reviewStatus.optional(),
  department: z.uuid().optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
});

export const reviewCommand = z.object({
  eventId: z.uuid(),
  registrationId: z.uuid(),
  requestKey: z.uuid(),
  version: z.coerce.number().int().positive().max(2147483647),
  action: z.enum(["APPROVE", "REJECT", "PROMOTE", "CANCEL"]),
  eligible: z.boolean().default(false),
  reason: z.string().trim().max(500).optional(),
});

export const cutoffCommand = z.object({
  eventId: z.uuid(),
  version: z.coerce.number().int().positive().max(2147483647),
  cutoff: z.iso.datetime({ offset: true }),
});
