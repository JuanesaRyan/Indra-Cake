"use client";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { shrinkFormImages } from "./shrinkImage";
import type { ActionState } from "@/backend/lib/admin-action";

type Props = {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  submitLabel?: string;
  resetOnSuccess?: boolean;
  inline?: boolean;
  confirmText?: string;
};

export function ActionForm({ action, children, className = "", submitLabel = "Simpan", resetOnSuccess, inline, confirmText }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const [preparing, setPreparing] = useState(false);
  useEffect(() => { if (state?.ok && resetOnSuccess) ref.current?.reset(); }, [state, resetOnSuccess]);
  return (
    <form ref={ref} className={className} onSubmit={async (e) => {
      // Submit manually so React does not reset the fields when the server returns a validation error.
      e.preventDefault();
      if (confirmText && !confirm(confirmText)) return;
      const raw = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      setPreparing(true);
      const fd = await shrinkFormImages(raw).finally(() => setPreparing(false));
      startTransition(() => formAction(fd));
    }}>
      {children}
      <div className={`flex flex-wrap items-center gap-3 ${inline ? "" : "mt-6"}`}>
        <button className="btn btn-dark !min-h-10 !px-5" disabled={pending || preparing}>{preparing ? "Menyiapkan foto…" : pending ? "Menyimpan…" : submitLabel}</button>
        <p aria-live="polite" className={`text-sm ${state?.error ? "text-red-800" : "text-emerald-800"}`}>{state?.error ?? state?.ok ?? ""}</p>
      </div>
    </form>
  );
}

/** A destructive button that asks first; pass a bound server action. */
export function DeleteButton({ action, label = "Hapus", confirmText = "Hapus data ini? Tindakan ini tidak bisa dibatalkan." }: { action: () => Promise<void>; label?: string; confirmText?: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(confirmText)) e.preventDefault(); }}>
      <button className="text-sm text-red-800 underline-offset-4 hover:underline">{label}</button>
    </form>
  );
}
