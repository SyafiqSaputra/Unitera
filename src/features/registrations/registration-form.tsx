"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { EnrollmentSteps } from "@/components/forms/enrollment-steps";
import { buttonVariants } from "@/components/ui/button";
import type { PublicEvent } from "@/features/events/events";
import { registerParticipant } from "./actions";

export function RegistrationForm({ event, requestKey }: { event: PublicEvent; requestKey: string }) {
  const [state, action, pending] = useActionState(registerParticipant, {});
  const [details, setDetails] = useState({ name: "", employeeId: "", departmentId: "", phone: "", workArea: "", preference: "" });
  const [review, setReview] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorSummary = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const department = event.departments.find(({ id }) => id === details.departmentId)?.name;

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [review]);
  useEffect(() => {
    if (state.error) errorSummary.current?.focus();
  }, [state]);

  function goTo(next: boolean) {
    moved.current = true;
    setReview(next);
  }

  function issue(name: string) {
    const message = state.fields?.[name]?.[0];
    const id = "registration-issue-" + name;
    return {
      attributes: message ? { "aria-invalid": true, "aria-describedby": id } : {},
      hint: message ? <small id={id} className="enrollment-error">{message}</small> : null,
    };
  }

  function reviewDetails(eventForm: FormEvent<HTMLFormElement>) {
    if (review) return;
    eventForm.preventDefault();
    goTo(true);
  }

  return (
    <form action={action} onSubmit={reviewDetails} className="workflow-form" aria-busy={pending}>
      <EnrollmentSteps current={review ? 4 : 3} />
      <h2 ref={heading} tabIndex={-1} className="enrollment-heading">{review ? "Tinjau pendaftaran" : "Data peserta"}</h2>
      <input type="hidden" name="eventId" value={event.id} />
      <input type="hidden" name="termsVersion" value={event.termsVersion} />
      <input type="hidden" name="requestKey" value={requestKey} />
      <fieldset hidden={review} aria-label="Data peserta">
        <label>Nama lengkap <input name="name" autoComplete="name" maxLength={160} value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} {...issue("name").attributes} required />{issue("name").hint}</label>
        <label>Nomor pekerja <input name="employeeId" maxLength={80} value={details.employeeId} onChange={(e) => setDetails({ ...details, employeeId: e.target.value })} {...issue("employeeId").attributes} required />{issue("employeeId").hint}</label>
        <div className="workflow-field">
          <label htmlFor="registration-department">Departemen</label>
          <select id="registration-department" name="departmentId" value={details.departmentId} onChange={(e) => setDetails({ ...details, departmentId: e.target.value })} {...issue("departmentId").attributes} required>
            <option value="" disabled>Pilih departemen</option>
            {event.departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>{issue("departmentId").hint}
        </div>
        <label>WhatsApp <input name="phone" type="tel" autoComplete="tel" maxLength={40} value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} {...issue("phone").attributes} required />{issue("phone").hint}</label>
        <label>Area kerja (opsional) <input name="workArea" maxLength={160} value={details.workArea} onChange={(e) => setDetails({ ...details, workArea: e.target.value })} /></label>
        <label>Preferensi tim (opsional) <textarea name="preference" maxLength={500} value={details.preference} onChange={(e) => setDetails({ ...details, preference: e.target.value })} /></label>
      </fieldset>
      {review && (
        <fieldset>
          <legend>Tinjau dan setujui</legend>
          <dl className="participant-facts">
            <div><dt>Nama lengkap</dt><dd>{details.name}</dd></div>
            <div><dt>Nomor pekerja</dt><dd>{details.employeeId}</dd></div>
            <div><dt>Departemen</dt><dd>{department}</dd></div>
            <div><dt>WhatsApp</dt><dd>{details.phone}</dd></div>
            {details.workArea && <div><dt>Area kerja</dt><dd>{details.workArea}</dd></div>}
            {details.preference && <div><dt>Preferensi tim</dt><dd>{details.preference}</dd></div>}
          </dl>
          <details open>
            <summary>Ketentuan acara</summary>
            <p className="whitespace-pre-wrap">{event.terms}</p>
          </details>
          <label className="workflow-checkbox"><input type="checkbox" name="consent" required /> Saya menyetujui ketentuan acara.</label>
        </fieldset>
      )}
      {state.error && <div ref={errorSummary} tabIndex={-1} role="alert"><p>{state.error}</p>
        {Object.values(state.fields ?? {}).flat().filter(Boolean).map((message, index) => <p key={index}>{message}</p>)}
      </div>}
      <div className="workflow-actions">
        {review && <button type="button" onClick={() => goTo(false)} className={buttonVariants({ variant: "outline" })} disabled={pending}>Ubah data</button>}
        <button className={buttonVariants()} disabled={pending}>{pending ? "Mengirim…" : review ? "Kirim pendaftaran" : "Tinjau pendaftaran"}</button>
      </div>
    </form>
  );
}
