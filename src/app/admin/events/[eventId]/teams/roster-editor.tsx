"use client";

import { useState } from "react";
import { ActionForm } from "@/components/forms/action-form";
import { buttonVariants } from "@/components/ui/button";
import { submitRoster } from "@/features/teams/actions";
import type { RosterTeam, TeamPlanning } from "@/features/teams/contract";
import { generateTeams, type TeamMethod } from "@/features/teams/generator";

export function RosterEditor({ eventId, planning, initialSeed }: {
  eventId: string;
  planning: TeamPlanning;
  initialSeed: string;
}) {
  const eligible = new Map(planning.pool.map((person) => [person.id, person]));
  const [method, setMethod] = useState<TeamMethod>(planning.method ?? "BALANCED");
  const [seed, setSeed] = useState(planning.seed ?? initialSeed);
  const [maxSize, setMaxSize] = useState<4 | 5>(planning.maxSize);
  const [mode, setMode] = useState<"GENERATE" | "EDIT">("EDIT");
  const [config, setConfig] = useState({ method, seed, maxSize });
  const [warning, setWarning] = useState<string>();
  const [roster, setRoster] = useState<RosterTeam[]>(() => planning.teams.map((team) => ({
    id: team.id, name: team.name, color: team.color,
    memberIds: team.members.filter(({ id }) => eligible.has(id)).map(({ id }) => id),
    captainId: team.members.find(({ captain, id }) => captain && eligible.has(id))?.id ?? "",
  })));

  function preview() {
    if (!seed.trim() || seed.length > 100) {
      setWarning("Isi seed dengan 1–100 karakter.");
      return;
    }
    const proposal = generateTeams(planning.pool, maxSize, method, seed.trim());
    if (!proposal) {
      setWarning("Jumlah peserta saat ini belum dapat dibagi menjadi tim berisi 4–" + maxSize + " orang.");
      return;
    }
    setRoster(proposal.map(({ name, memberIds, captainId }) => ({
      id: crypto.randomUUID(), name, memberIds, captainId, color: null,
    })));
    setMode("GENERATE");
    setConfig({ method, seed: seed.trim(), maxSize });
    setWarning(undefined);
  }

  function update(teamId: string, change: Partial<RosterTeam>) {
    setRoster((current) => current.map((team) => team.id === teamId ? { ...team, ...change } : team));
  }

  function move(memberId: string, targetId: string) {
    setRoster((current) => current.map((team) => {
      if (team.id === targetId) {
        return team.memberIds.includes(memberId) ? team : { ...team, memberIds: [...team.memberIds, memberId] };
      }
      return {
        ...team,
        memberIds: team.memberIds.filter((id) => id !== memberId),
        captainId: team.captainId === memberId ? "" : team.captainId,
      };
    }));
  }

  const assigned = new Set(roster.flatMap(({ memberIds }) => memberIds));
  const unassigned = planning.pool.filter(({ id }) => !assigned.has(id));
  const validSizes = roster.every(({ memberIds }) => memberIds.length >= 4 && memberIds.length <= config.maxSize);

  return (
    <>
      {["NONE", "DRAFT"].includes(planning.state) && (
        <section className="workflow-card">
          <h2>Pratinjau pembagian</h2>
          <div className="workflow-form">
            <label>Metode
              <select value={method} onChange={(event) => setMethod(event.target.value === "RANDOM" ? "RANDOM" : "BALANCED")}>
                <option value="BALANCED">Seimbang lintas departemen</option><option value="RANDOM">Acak</option>
              </select>
            </label>
            <label>Maksimum anggota
              <select value={maxSize} onChange={(event) => setMaxSize(event.target.value === "4" ? 4 : 5)}>
                <option value="5">5 anggota</option><option value="4">4 anggota</option>
              </select>
            </label>
            <label>Seed pembagian <input value={seed} maxLength={100} onChange={(event) => setSeed(event.target.value)} /></label>
            <button type="button" className={buttonVariants()} onClick={preview}>Buat pratinjau tim</button>
            {warning && <p role="alert">{warning}</p>}
          </div>
        </section>
      )}
      {roster.length > 0 && (
        <ActionForm action={submitRoster} label="Simpan susunan tim">
          <input type="hidden" name="eventId" value={eventId} />
          <input type="hidden" name="version" value={planning.version} />
          <input type="hidden" name="poolVersion" value={planning.poolVersion} />
          <input type="hidden" name="teams" value={JSON.stringify(roster)} />
          <input type="hidden" name="mode" value={mode} />
          <input type="hidden" name="method" value={config.method} />
          <input type="hidden" name="maxSize" value={config.maxSize} />
          <input type="hidden" name="seed" value={config.seed} />
          <p>{roster.length} tim · {assigned.size} peserta masuk susunan</p>
          {unassigned.length > 0 && (
            <fieldset className="workflow-card">
              <legend>Peserta belum ditempatkan</legend>
              {unassigned.map((person) => (
                <label key={person.id}>{person.name} · {person.department}
                  <select value="" onChange={(event) => move(person.id, event.target.value)}>
                    <option value="" disabled>Pilih tim</option>
                    {roster.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
                  </select>
                </label>
              ))}
            </fieldset>
          )}
          {!validSizes && <p role="status">Atur kembali anggota sampai setiap tim berisi 4–{config.maxSize} peserta.</p>}
          {roster.map((team, slot) => {
            const departments = new Map<string, number>();
            for (const id of team.memberIds) {
              const department = eligible.get(id)?.department;
              if (department) departments.set(department, (departments.get(department) ?? 0) + 1);
            }
            return (
              <fieldset className="workflow-card" key={team.id}>
                <legend>{team.name || "Tim " + (slot + 1)} · {team.memberIds.length} anggota</legend>
                <label>Nama tim <input value={team.name} maxLength={100} onChange={(event) => update(team.id, { name: event.target.value })} required /></label>
                <label>Warna tim (opsional, format #RRGGBB)
                  <input value={team.color ?? ""} pattern="#[0-9A-Fa-f]{6}" onChange={(event) => update(team.id, { color: event.target.value || null })} />
                </label>
                <label>Ketua tim
                  <select value={team.captainId} onChange={(event) => update(team.id, { captainId: event.target.value })} required>
                    <option value="" disabled>Pilih ketua</option>
                    {team.memberIds.map((id) => <option key={id} value={id}>{eligible.get(id)?.name}</option>)}
                  </select>
                </label>
                {departments.size > 0 && <p>{[...departments].map(([department, count]) => department + " " + count).join(" · ")}</p>}
                {departments.size < team.memberIds.length && <p>Ada anggota dari departemen yang sama.</p>}
                {team.memberIds.map((id) => (
                  <label key={id}>Tim untuk {eligible.get(id)?.name}
                    <select value={team.id} onChange={(event) => move(id, event.target.value)}>
                      {roster.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                  </label>
                ))}
              </fieldset>
            );
          })}
          {mode === "GENERATE" && planning.state === "DRAFT" && (
            <label className="workflow-checkbox"><input type="checkbox" name="confirm" required /> Ganti draf pembagian yang tersimpan.</label>
          )}
          {planning.state === "PUBLISHED" && <label>Alasan mengubah tim terbit <textarea name="reason" required maxLength={500} /></label>}
        </ActionForm>
      )}
    </>
  );
}
