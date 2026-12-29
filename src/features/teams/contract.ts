import { z } from "zod";

export const rosterTeam = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(100),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).nullable(),
  captainId: z.uuid(),
  memberIds: z.array(z.uuid()).min(4).max(5),
});

export type RosterTeam = z.infer<typeof rosterTeam>;

const person = z.object({ id: z.uuid(), name: z.string(), departmentId: z.uuid(), department: z.string() });
export const planningSchema = z.object({
  eventName: z.string(), registrationClosed: z.boolean(), poolVersion: z.string(), stale: z.boolean(),
  state: z.enum(["NONE", "DRAFT", "PUBLISHED", "LOCKED"]), version: z.number(),
  maxSize: z.union([z.literal(4), z.literal(5)]), seed: z.string().nullable(),
  method: z.enum(["BALANCED", "RANDOM"]).nullable(), pool: z.array(person),
  teams: z.array(z.object({
    id: z.uuid(), name: z.string(), color: z.string().nullable(), number: z.number(),
    members: z.array(person.extend({ captain: z.boolean() })),
  })),
});

export type TeamPlanning = z.infer<typeof planningSchema>;

export const saveRosterSchema = z.object({
  eventId: z.uuid(), version: z.coerce.number().int().nonnegative(),
  poolVersion: z.string().regex(/^[0-9a-f]{64}$/), method: z.enum(["BALANCED", "RANDOM"]),
  seed: z.string().trim().min(1).max(100),
  maxSize: z.coerce.number().pipe(z.union([z.literal(4), z.literal(5)])),
  teams: z.array(rosterTeam).min(1),
  mode: z.enum(["GENERATE", "EDIT"]), confirm: z.boolean().default(false),
  reason: z.string().trim().max(500).optional(),
});
