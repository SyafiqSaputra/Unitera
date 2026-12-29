import { z } from "zod";

export const missionCode = z.enum(["MIND_MAZE", "BUILD_LAB", "BRAIN_BLITZ", "STRATEGY_ROOM"]);
const criterion = z.object({ name: z.string().trim().min(1).max(100), maxPoints: z.number().int().min(1).max(100) });
export const missionSchema = z.object({
  code: missionCode,
  name: z.string(),
  zone: z.string().trim().min(1).max(100),
  durationMinutes: z.number().int().min(1).max(1440),
  capacity: z.number().int().positive().max(2147483647),
  rules: z.string().max(4000),
  rubric: z.array(criterion).min(1).max(20),
});
export type Mission = z.infer<typeof missionSchema>;
export const sessionSchema = z.object({
  id: z.uuid(),
  missionCode,
  startsAt: z.iso.datetime({ offset: true }),
  assignments: z.array(z.object({ teamId: z.uuid(), judgeId: z.uuid() })),
});
export type Session = z.infer<typeof sessionSchema>;

const baseline = (code: Mission["code"], name: string, rules: string, criteria: string[]): Mission => ({
  code, name, zone: "", rules, durationMinutes: 20, capacity: 1,
  rubric: criteria.map((name, index) => ({ name, maxPoints: criteria.length === 1 ? 100 : 40 - index * 10 })),
});
export const missionBaselines = [
  baseline("MIND_MAZE", "Mind Maze", "Pecahkan rangkaian teka-teki dan serahkan satu jawaban tim.", ["Ketepatan", "Kecepatan", "Kerja sama", "Kepatuhan"]),
  baseline("BUILD_LAB", "Build Lab", "Bangun struktur dari material seragam dan ikuti prosedur uji yang ditetapkan.", ["Stabilitas", "Tinggi", "Kreativitas", "Kolaborasi"]),
  baseline("BRAIN_BLITZ", "Brain Blitz", "Jawab 20 soal. Setiap jawaban benar bernilai 5 poin.", ["Jawaban benar"]),
  baseline("STRATEGY_ROOM", "Strategy Room", "Alokasikan 100 unit sumber daya untuk menyelesaikan skenario dan presentasikan alasannya.", ["Efektivitas", "Pengelolaan", "Argumentasi", "Kolaborasi"]),
];

export const planningSchema = z.object({
  eventName: z.string(), eventStatus: z.string(), timeZone: z.string(), startsAt: z.string(), endsAt: z.string(),
  version: z.number(), publishedRevision: z.number().nullable(), draftRevision: z.number().nullable(),
  teamVersion: z.number(), teamState: z.enum(["NONE", "DRAFT", "PUBLISHED", "LOCKED"]),
  transitionMinutes: z.number(), missions: z.array(missionSchema), sessions: z.array(sessionSchema),
  teams: z.array(z.object({ id: z.uuid(), name: z.string() })),
  judges: z.array(z.object({ id: z.uuid(), email: z.email() })),
});
export type Planning = z.infer<typeof planningSchema>;
export const publishedSchema = z.object({
  name: z.string(), timeZone: z.string(), publishedAt: z.string(), revised: z.boolean(),
  slots: z.array(z.object({ mission: z.string(), zone: z.string(), startsAt: z.string(), endsAt: z.string(), team: z.string().nullable() })),
});
export type PublishedSchedule = z.infer<typeof publishedSchema>;
