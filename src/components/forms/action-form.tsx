"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { FormState } from "@/features/shared/form-state";

export function ActionForm({ action, children, label }: {
  action: (previous: FormState, payload: FormData) => Promise<FormState>;
  children?: ReactNode;
  label: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const error = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.error) error.current?.focus();
  }, [state]);

  return (
    <form action={submit} className="workflow-form" aria-busy={pending}>
      {children}
      {state.error && <p ref={error} tabIndex={-1} role="alert">{state.error}</p>}
      {state.message && <p role="status">{state.message}</p>}
      <button type="submit" className={buttonVariants()} disabled={pending}>{pending ? "Memproses…" : label}</button>
    </form>
  );
}
