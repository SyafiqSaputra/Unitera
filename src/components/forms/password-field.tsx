"use client";

import { useId, useState } from "react";

export function PasswordField({ label, name = "password", autoComplete, minLength }: {
  label: string;
  name?: string;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const showRequirements = autoComplete === "new-password" && name === "password" && minLength !== undefined;
  const visibilityAction = visible ? "Sembunyikan" : "Lihat";

  return <div className="workflow-field">
    <label htmlFor={id}>{label}</label>
    {showRequirements && <p id={id + "-hint"}>Gunakan {minLength}–72 karakter.</p>}
    <div className="password-control">
      <input id={id} name={name} type={visible ? "text" : "password"} required
        autoComplete={autoComplete} minLength={minLength} maxLength={72}
        aria-describedby={showRequirements ? id + "-hint" : undefined} />
      <button type="button" aria-controls={id} aria-label={visibilityAction + " " + label.toLowerCase()}
        onClick={() => setVisible(!visible)}>{visibilityAction}</button>
    </div>
  </div>;
}
