"use client";

import { useState } from "react";

export function JudgeScorePreview() {
  const [entry, setEntry] = useState("");
  const count = Number(entry);
  const valid = entry !== "" && Number.isInteger(count) && count >= 0 && count <= 20;
  const invalid = entry !== "" && !valid;

  return <section className="workflow-card ops-gate" aria-labelledby="score-heading">
    <h2 id="score-heading">Rubrik Brain Blitz</h2>
    <p>Tim Contoh · Tiap jawaban benar bernilai 5 poin.</p>
    <div className="workflow-form">
      <label>Jawaban benar <input type="number" inputMode="numeric" min={0} max={20} step={1}
        value={entry} onChange={(event) => setEntry(event.target.value)}
        aria-invalid={invalid || undefined} aria-describedby={invalid ? "score-range score-error" : "score-range"} /></label>
      <p id="score-range">Masukkan bilangan bulat dari 0 sampai 20.</p>
      {invalid && <p id="score-error" role="alert">Periksa rentang dan gunakan bilangan bulat.</p>}
      <output aria-live="polite">{valid ? "Pratinjau nilai " + count * 5 + " dari 100" : "Pratinjau nilai belum tersedia"}</output>
    </div>
  </section>;
}
