import { describe, expect, it } from "vitest";
import { missionBaselines } from "@/features/scheduling/contract";
import { buildRotation } from "@/features/scheduling/rotation";

function fixture() {
  let sequence = 0;
  return {
    startsAt: "2027-02-18T09:00:00+07:00",
    eventStartsAt: "2027-02-18T09:00:00+07:00",
    endsAt: "2027-02-18T14:00:00+07:00",
    transitionMinutes: 5,
    newId: () => String(++sequence),
    missions: missionBaselines.map((mission) => ({ ...mission, zone: mission.name, capacity: 5 })),
    teams: Array.from({ length: 40 }, (_, index) => ({ id: "team-" + index, name: "Tim " + index })),
    judges: Array.from({ length: 20 }, (_, index) => ({ id: "judge-" + index, email: index + "@unitera.test" })),
  };
}

describe("rotation proposal", () => {
  it("fits each team into four different missions and assigns each judge once per round", () => {
    const input = fixture();
    const slots = buildRotation(input);
    expect(slots).toHaveLength(32);
    expect(slots[0].startsAt).toBe("2027-02-18T02:00:00.000Z");
    expect(slots[4].startsAt).toBe("2027-02-18T02:25:00.000Z");
    for (const team of input.teams) {
      const own = slots.filter(({ assignments }) => assignments.some(({ teamId }) => teamId === team.id));
      expect(own).toHaveLength(4);
      expect(new Set(own.map(({ missionCode }) => missionCode)).size).toBe(4);
    }
    for (const start of new Set(slots.map(({ startsAt }) => startsAt))) {
      const assignments = slots.filter(({ startsAt }) => startsAt === start).flatMap(({ assignments }) => assignments);
      expect(new Set(assignments.map(({ judgeId }) => judgeId)).size).toBe(assignments.length);
    }
  });

  it("uses more batches when arena capacity is lower", () => {
    const input = fixture();
    input.missions[0].capacity = 2;
    const slots = buildRotation({ ...input, endsAt: "2027-02-18T21:00:00+07:00" });
    expect(slots).toHaveLength(80);
    expect(slots.every(({ assignments }) => assignments.length <= 2)).toBe(true);
  });

  it("rejects overlapping automatic arenas or rotations outside event hours", () => {
    const input = fixture();
    expect(() => buildRotation({ ...input, endsAt: input.startsAt })).toThrow("melebihi waktu acara");
    input.missions[0].zone = input.missions[1].zone.toUpperCase();
    expect(() => buildRotation(input)).toThrow("arena berbeda");
  });

  it("preserves the lower event boundary when PostgreSQL returns microseconds", () => {
    const startsAt = "2027-02-18T09:00:00.123456+07:00";
    const slots = buildRotation({ ...fixture(), startsAt, eventStartsAt: startsAt });
    expect(slots[0].startsAt).toBe("2027-02-18T02:00:00.124Z");
  });
});
