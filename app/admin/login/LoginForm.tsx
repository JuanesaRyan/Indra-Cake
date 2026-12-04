"use client";
import { startTransition, useActionState } from "react";
import { login } from "@/backend/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form className="mt-8 space-y-6" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }}>
      <label className="block"><span className="label">Email</span><input name="email" type="email" autoComplete="username" required className="field" /></label>
      <label className="block"><span className="label">Kata sandi</span><input name="password" type="password" autoComplete="current-password" required className="field" /></label>
      {state?.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      <button className="btn btn-dark w-full" disabled={pending}>{pending ? "Memeriksa…" : "Masuk"}</button>
    </form>
  );
}
