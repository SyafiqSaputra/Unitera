"use client";

import { useRef, useState, type FormEvent } from "react";
import { buttonVariants } from "@/components/ui/button";

const sampleTicket = "SIM-1042";
type Result = "eligible" | "duplicate" | "revoked" | "unknown" | "confirmed";

export function GatePreview() {
  const [mode, setMode] = useState<"scan" | "manual">("scan");
  const [result, setResult] = useState<Result | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const nextControl = useRef<HTMLButtonElement>(null);
  const ticketInput = useRef<HTMLInputElement>(null);

  function resolve(ticket: string) {
    if (ticket === sampleTicket) setResult(confirmed ? "duplicate" : "eligible");
    else if (ticket === "SIM-1043") setResult("revoked");
    else setResult("unknown");
  }

  function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ticket = new FormData(event.currentTarget).get("ticket");
    if (typeof ticket === "string") resolve(ticket.trim().toUpperCase());
  }

  function focusInput() {
    if (mode === "manual") ticketInput.current?.focus();
    else nextControl.current?.focus();
  }

  return <section className="workflow-card ops-gate" aria-labelledby="gate-label">
    <h2 id="gate-label">Pemeriksaan tiket</h2>
    <div className="ops-mode" role="group" aria-label="Metode pemeriksaan">
      <button type="button" aria-pressed={mode === "scan"} onClick={() => { setMode("scan"); setResult(null); }}>Pindai QR</button>
      <button type="button" aria-pressed={mode === "manual"} onClick={() => { setMode("manual"); setResult(null); }}>Cari manual</button>
    </div>
    {mode === "scan" ? <>
      <div className="ops-viewfinder"><div>Kamera dinonaktifkan di simulasi.</div></div>
      <button type="button" ref={nextControl} className={buttonVariants()} onClick={() => resolve(sampleTicket)}>Simulasikan pindai</button>
    </> : <form className="workflow-form" onSubmit={find}>
      <label>Nomor tiket <input ref={ticketInput} name="ticket" aria-describedby="gate-example" required maxLength={32} /></label>
      <p id="gate-example">Contoh aktif {sampleTicket}. Contoh dicabut SIM-1043.</p>
      <button className={buttonVariants()} type="submit">Cari tiket contoh</button>
    </form>}
    <div role="status" className="ops-gate-result">
      {result === "eligible" && <p><strong>Tiket valid.</strong> Peserta Contoh · {sampleTicket}. Kehadiran belum dikonfirmasi.</p>}
      {result === "duplicate" && <p><strong>Sudah hadir.</strong> Pemindaian ulang tidak menambah kehadiran simulasi.</p>}
      {result === "revoked" && <p><strong>Tiket dicabut.</strong> Kehadiran tidak dapat dicatat.</p>}
      {result === "unknown" && <p><strong>Tiket tidak ditemukan.</strong> Periksa nomor lalu coba lagi.</p>}
      {result === "confirmed" && <p><strong>Kehadiran simulasi dikonfirmasi.</strong> {sampleTicket} · Peserta Contoh.</p>}
    </div>
    <div className="workflow-actions">
      {result === "eligible" && <button type="button" className={buttonVariants()} onClick={() => {
        setConfirmed(true);
        setResult("confirmed");
        focusInput();
      }}>Konfirmasi kehadiran simulasi</button>}
      {result && <button type="button" className="ops-dialog-trigger" onClick={() => { setResult(null); focusInput(); }}>Periksa tiket berikutnya</button>}
    </div>
  </section>;
}
