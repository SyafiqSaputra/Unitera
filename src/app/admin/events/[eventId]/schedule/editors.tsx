"use client";

import { useState } from "react";
import { ActionForm } from "@/components/forms/action-form";
import { buttonVariants } from "@/components/ui/button";
import { submitMissions, submitSchedule } from "@/features/scheduling/actions";
import { missionBaselines, type Mission, type Planning, type Session } from "@/features/scheduling/contract";
import { buildRotation } from "@/features/scheduling/rotation";

const outline = buttonVariants({ variant: "outline" });

export function MissionEditor({ eventId, plan }: { eventId: string; plan: Planning }) {
  const [missions, setMissions] = useState(() => missionBaselines.map((base) => plan.missions.find((item) => item.code === base.code) ?? base));
  function update(code: Mission["code"], patch: Partial<Mission>) {
    setMissions((current) => current.map((item) => item.code === code ? { ...item, ...patch } : item));
  }

  return <ActionForm action={submitMissions} label="Simpan konfigurasi misi">
    <input name="eventId" type="hidden" value={eventId} />
    <input name="version" type="hidden" value={plan.version} />
    <input name="missions" type="hidden" value={JSON.stringify(missions)} />
    {missions.map((mission) => (
      <fieldset className="workflow-card" key={mission.code}>
        <legend>{mission.name}</legend>
        <label>Arena <input required maxLength={100} value={mission.zone} onChange={(e) => update(mission.code, { zone: e.target.value })} /></label>
        <label>Durasi (menit) <input type="number" min={1} max={1440} required value={mission.durationMinutes || ""} onChange={(e) => update(mission.code, { durationMinutes: Number(e.target.value) })} /></label>
        <label>Kapasitas (tim per sesi) <input type="number" min={1} required value={mission.capacity || ""} onChange={(e) => update(mission.code, { capacity: Number(e.target.value) })} /></label>
        <label>Aturan <textarea maxLength={4000} value={mission.rules} onChange={(e) => update(mission.code, { rules: e.target.value })} /></label>
        <p><strong>Rubrik · {mission.rubric.reduce((total, item) => total + item.maxPoints, 0)} / 100 poin</strong></p>
        {mission.rubric.map((criterion, index) => (
          <div className="workflow-actions" key={index}>
            <label>Kriteria {index + 1} <input required maxLength={100} value={criterion.name} onChange={(e) => update(mission.code, { rubric: mission.rubric.map((item, i) => i === index ? { ...item, name: e.target.value } : item) })} /></label>
            <label>Poin maksimum <input type="number" min={1} max={100} required value={criterion.maxPoints || ""} readOnly={mission.code === "BRAIN_BLITZ"} onChange={(e) => update(mission.code, { rubric: mission.rubric.map((item, i) => i === index ? { ...item, maxPoints: Number(e.target.value) } : item) })} /></label>
            {mission.rubric.length > 1 && <button type="button" className={outline} onClick={() => update(mission.code, { rubric: mission.rubric.filter((_, i) => index !== i) })}>Hapus kriteria {index + 1}</button>}
          </div>
        ))}
        {mission.code !== "BRAIN_BLITZ" && mission.rubric.length < 20 && <button type="button" className={outline}
          onClick={() => update(mission.code, { rubric: [...mission.rubric, { name: "", maxPoints: 1 }] })}>Tambah kriteria</button>}
      </fieldset>
    ))}
  </ActionForm>;
}

export function ScheduleEditor({ eventId, plan }: { eventId: string; plan: Planning }) {
  const [sessions, setSessions] = useState(plan.sessions);
  const [start, setStart] = useState(plan.startsAt);
  const [transition, setTransition] = useState(plan.transitionMinutes);
  const [error, setError] = useState("");
  const [replace, setReplace] = useState(false);

  function generate() {
    try {
      setSessions(buildRotation({ ...plan, startsAt: start, eventStartsAt: plan.startsAt, transitionMinutes: transition, newId: () => crypto.randomUUID() }));
      setError("");
      setReplace(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Rotasi gagal dibuat.");
    }
  }

  function update(id: string, patch: Partial<Session>) {
    setSessions((current) => current.map((session) => session.id === id ? { ...session, ...patch } : session));
  }

  return <ActionForm action={submitSchedule} label="Simpan draf jadwal">
    <input type="hidden" name="eventId" value={eventId} />
    <input type="hidden" name="version" value={plan.version} />
    <input type="hidden" name="teamVersion" value={plan.teamVersion} />
    <input type="hidden" name="sessions" value={JSON.stringify(sessions)} />
    <p>Masukkan tanggal dan jam ISO dengan offset zona waktu, misalnya 2027-02-18T09:00:00+07:00.</p>
    <label>Jeda antarmisi (menit) <input type="number" name="transition" min={0} max={120} required value={transition} onChange={(e) => setTransition(Number(e.target.value))} /></label>
    <label>Waktu mulai rotasi <input value={start} onChange={(e) => setStart(e.target.value)} /></label>
    {!!sessions.length && <label><input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> Ganti susunan di editor dengan rotasi baru</label>}
    <button type="button" className={outline} disabled={!!sessions.length && !replace} onClick={generate}>Buat rotasi otomatis</button>
    {error && <p role="alert">{error}</p>}
    {sessions.map((session, index) => (
      <details className="workflow-card" key={session.id}>
        <summary>Sesi {index + 1} · {plan.missions.find(({ code }) => code === session.missionCode)?.name} · {session.startsAt}</summary>
        <label>Misi <select value={session.missionCode} onChange={(e) => update(session.id, { missionCode: e.target.value as Session["missionCode"] })}>
          {plan.missions.map(({ code, name, zone }) => <option key={code} value={code}>{name} · {zone}</option>)}
        </select></label>
        <label>Waktu mulai sesi <input value={session.startsAt} onChange={(e) => update(session.id, { startsAt: e.target.value })} /></label>
        {session.assignments.map((assignment, i) => (
          <div className="workflow-actions" key={i}>
            <label>Tim {i + 1} <select value={assignment.teamId} onChange={(e) => update(session.id, { assignments: session.assignments.map((item, j) => i === j ? { ...item, teamId: e.target.value } : item) })}>
              <option value="">Pilih tim</option>
              {plan.teams.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select></label>
            <label>Juri {i + 1} <select value={assignment.judgeId} onChange={(e) => update(session.id, { assignments: session.assignments.map((item, j) => i === j ? { ...item, judgeId: e.target.value } : item) })}>
              <option value="">Pilih juri</option>
              {plan.judges.map(({ id, email }) => <option key={id} value={id}>{email}</option>)}
            </select></label>
            <button type="button" className={outline} onClick={() => update(session.id, { assignments: session.assignments.filter((_, j) => i !== j) })}>Hapus penugasan {i + 1}</button>
          </div>
        ))}
        <div className="workflow-actions">
          <button type="button" className={outline} onClick={() => update(session.id, { assignments: [...session.assignments, { teamId: "", judgeId: "" }] })}>Tambah penugasan</button>
          <button type="button" className={outline} onClick={() => setSessions((current) => current.filter(({ id }) => id !== session.id))}>Hapus sesi</button>
        </div>
      </details>
    ))}
    <button type="button" className={outline} onClick={() => setSessions((current) => [...current, {
      id: crypto.randomUUID(), missionCode: plan.missions[0].code, startsAt: start, assignments: [],
    }])}>Tambah sesi</button>
  </ActionForm>;
}
