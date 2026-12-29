"use client";

import { useId, useRef, type ReactNode } from "react";

export function OperationsConfirmation({ trigger, description, children }: {
  trigger: string; description: string; children: ReactNode;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  return <>
    <button type="button" className="ops-dialog-trigger" onClick={() => {
      dialog.current?.showModal();
      cancel.current?.focus();
    }}>{trigger}</button>
    <dialog ref={dialog} aria-labelledby={id} aria-describedby={id + "-description"} className="ops-dialog">
      <h2 id={id}>{trigger}</h2>
      <p id={id + "-description"}>{description}</p>
      <button ref={cancel} type="button" className="ops-dialog-trigger" onClick={() => dialog.current?.close()}>Kembali</button>
      {children}
    </dialog>
  </>;
}
