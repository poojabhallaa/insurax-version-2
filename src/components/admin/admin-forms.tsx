"use client";

import { useActionState, useState, useTransition } from "react";
import { PasswordInput } from "./password-input";
import { addAdmin, changeMyPassword, removeAdmin, setAdminPassword, type Result } from "@/app/admin/actions";

const input = "mt-2 h-13 w-full rounded-xl border border-ink/25 bg-white px-4 text-lg";
const button = "h-13 rounded-full bg-navy px-8 text-[17px] text-white transition-colors hover:bg-blue disabled:opacity-60";

function Message({ result }: { result: Result }) {
  if (result?.error) return <p role="alert" className="mt-4 rounded-xl bg-coral/15 p-3.5 text-base text-[#8a2a20]">{result.error}</p>;
  if (result?.done) return <p role="status" className="mt-4 rounded-xl bg-teal/40 p-3.5 text-base">{result.done}</p>;
  return null;
}

function Field({ id, label, type = "password", autoComplete = "new-password", value }: { id: string; label: string; type?: string; autoComplete?: string; value?: string }) {
  return (
    <div className="min-w-0 flex-1 basis-60">
      <label htmlFor={id} className="text-base font-medium">{label}</label>
      {type === "password"
        ? <PasswordInput key={value} id={id} name={id.split("-")[0]} autoComplete={autoComplete} defaultValue={value} required className={input} />
        : <input key={value} id={id} name={id.split("-")[0]} type={type} autoComplete={autoComplete} defaultValue={value} required className={input} />}
    </div>
  );
}

export function ChangeMyPassword() {
  const [result, action, pending] = useActionState(changeMyPassword, null);
  return (
    <form action={action} className="mt-8 max-w-[560px] rounded-[14px] bg-white p-6 md:p-8">
      <div className="grid gap-5">
        <Field id="current" label="Current password" autoComplete="current-password" />
        <Field id="new" label="New password (at least 8 characters)" />
        <Field id="confirm" label="New password again" />
      </div>
      <Message result={result} />
      <button disabled={pending} className={`${button} mt-6`}>{pending ? "Saving…" : "Change password"}</button>
      <p className="mt-4 text-base text-ink/70">You will be asked to sign in again with the new password.</p>
    </form>
  );
}

export function AddAdmin() {
  const [result, action, pending] = useActionState(addAdmin, null);
  return (
    <form key={result?.done} action={action} className="mt-8 rounded-[14px] bg-white p-6 md:p-8">
      <h2 className="display text-[28px]">Give someone access</h2>
      <p className="mt-1 text-base text-ink/75">Choose a password for them (at least 8 characters) and send it to them privately. They can change it under “My password”.</p>
      <div className="mt-5 flex flex-wrap items-end gap-4">
        <Field id="email" label="Their email" type="email" autoComplete="off" value={result?.email} />
        <Field id="password-add" label="Password for them" type="text" autoComplete="off" value={result?.password} />
        <button disabled={pending} className={button}>{pending ? "Adding…" : "Add admin"}</button>
      </div>
      <Message result={result} />
    </form>
  );
}

export function SetPassword({ id, email }: { id: number; email: string }) {
  const [open, setOpen] = useState(false);
  const [result, action, pending] = useActionState(setAdminPassword, null);
  if (!open) return <button type="button" onClick={() => setOpen(true)} aria-label={`Set password for ${email}`} className="underline underline-offset-4">Set password</button>;
  return (
    <form action={action} className="min-w-64">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`pw-${id}`} className="text-base font-medium">New password for {email}</label>
      <input key={result?.password} id={`pw-${id}`} name="password" type="text" autoComplete="off" defaultValue={result?.password} required autoFocus className={input} />
      <div className="mt-3 flex gap-4">
        <button disabled={pending} className="font-medium text-blue underline underline-offset-4">{pending ? "Saving…" : "Save"}</button>
        <button type="button" onClick={() => setOpen(false)} className="underline underline-offset-4">Close</button>
      </div>
      <Message result={result} />
    </form>
  );
}

export function RemoveAdmin({ id, email }: { id: number; email: string }) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  if (!asking) return <button type="button" onClick={() => setAsking(true)} aria-label={`Remove ${email}`} className="underline underline-offset-4">Remove</button>;
  return (
    <span className="inline-flex gap-4">
      <button type="button" autoFocus disabled={pending} onClick={() => start(() => removeAdmin(id))} className="font-medium text-[#a8382c] underline underline-offset-4">
        {pending ? "Removing…" : "Remove access"}
      </button>
      <button type="button" disabled={pending} onClick={() => setAsking(false)} className="underline underline-offset-4">Cancel</button>
    </span>
  );
}
