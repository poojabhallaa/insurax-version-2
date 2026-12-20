"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { Logo } from "../ui";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const [result, action, pending] = useActionState(login, null);
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <form action={action} className="w-full max-w-[420px] rounded-[14px] bg-white p-8 md:p-10">
        <Logo />
        <h1 className="display mt-8 text-[36px] leading-tight">Admin sign in</h1>
        <label htmlFor="email" className="mt-6 block text-base font-medium">Email</label>
        <input key={result?.email} id="email" name="email" type="email" autoComplete="username" defaultValue={result?.email} required autoFocus className="mt-2 h-13 w-full rounded-xl border border-ink/25 px-4 text-lg" />
        <label htmlFor="password" className="mt-5 block text-base font-medium">Password</label>
        <PasswordInput id="password" name="password" autoComplete="current-password" required className="mt-2 h-13 w-full rounded-xl border border-ink/25 px-4 text-lg" />
        {result?.error && <p role="alert" className="mt-4 rounded-xl bg-coral/15 p-3.5 text-base text-[#8a2a20]">{result.error}</p>}
        <button disabled={pending} className="mt-6 h-13 w-full rounded-full bg-navy text-lg text-white transition-colors hover:bg-blue disabled:opacity-60">
          {pending ? "Signing in…" : "Sign In"}
        </button>
      </form>
    </main>
  );
}
