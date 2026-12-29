import { z } from "zod";
import { missionBaselines, type Planning, type Session } from "./contract";

const zonedInstant = z.iso.datetime({ offset: true });

function ceilMilliseconds(value: string) {
  // PostgreSQL carries microseconds. A round-trip through Date must stay inside the event window.
  const fraction = /\.(\d+)/.exec(value)?.[1];
  return Date.parse(value) + Number(!!fraction && /[1-9]/.test(fraction.slice(3)));
}

export function buildRotation(input: Pick<Planning, "missions" | "teams" | "judges" | "endsAt" | "transitionMinutes"> & {
  startsAt: string; eventStartsAt: string; newId: () => string;
}): Session[] {
  const { missions, teams, judges, transitionMinutes, newId } = input;
  const arenas = missionBaselines.map(({ code }) => missions.find((mission) => mission.code === code));
  if (!arenas.every((mission) => mission !== undefined)
      || arenas.some((mission) => !mission.zone.trim() || mission.capacity <= 0 || mission.durationMinutes <= 0)) {
    throw new Error("Lengkapi konfigurasi empat misi.");
  }
  if (new Set(arenas.map(({ zone }) => zone.trim().toLowerCase())).size !== arenas.length) {
    throw new Error("Rotasi otomatis memerlukan arena berbeda. Susun sesi manual untuk arena yang dipakai bergantian.");
  }
  if (!teams.length || !judges.length) throw new Error("Publikasikan tim dan siapkan minimal satu juri aktif.");
  let start = ceilMilliseconds(input.startsAt);
  if (!zonedInstant.safeParse(input.startsAt).success || !Number.isFinite(start) || start < ceilMilliseconds(input.eventStartsAt)
      || !Number.isInteger(transitionMinutes) || transitionMinutes < 0 || transitionMinutes > 120) {
    throw new Error("Periksa waktu mulai dan jeda rotasi.");
  }
  const eventEnd = Date.parse(input.endsAt);
  const groupCount = Math.min(arenas.length, teams.length, judges.length);
  const groupSize = Math.min(Math.floor(judges.length / groupCount), ...arenas.map(({ capacity }) => capacity));
  const batchSize = groupCount * groupSize;
  const sessions: Session[] = [];
  for (let batch = 0; batch < teams.length; batch += batchSize) {
    const batchTeams = teams.slice(batch, batch + batchSize);
    for (let round = 0; round < arenas.length; round++) {
      let longest = 0;
      for (let group = 0; group < groupCount; group++) {
        const first = group * groupSize;
        const members = batchTeams.slice(first, first + groupSize);
        if (!members.length) continue;
        const mission = arenas[(round + group) % arenas.length];
        longest = Math.max(longest, mission.durationMinutes);
        sessions.push({
          id: newId(), missionCode: mission.code, startsAt: new Date(start).toISOString(),
          assignments: members.map(({ id }, index) => ({ teamId: id, judgeId: judges[first + index].id })),
        });
      }
      if (start + longest * 60000 > eventEnd) throw new Error("Rotasi melebihi waktu acara. Periksa kapasitas, juri, atau jam acara.");
      start += (longest + transitionMinutes) * 60000;
    }
  }
  return sessions;
}
