"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePassword, type AuthState } from "@/lib/auth-actions";
import { updateProfile, type ProfileState } from "@/lib/pism/perfil-actions";

export function ProfileForm({ apelido, whatsapp }: { apelido: string; whatsapp: string }) {
  const [state, action, pending] = useActionState(updateProfile, {} as ProfileState);
  return (
    <form action={action} className="space-y-4">
      <label className="block font-semibold text-navy-900">
        Apelido <span className="font-normal text-ink-soft">(aparece no ranking dos simulados)</span>
        <input name="apelido" defaultValue={apelido} maxLength={30} className="input mt-1.5" placeholder="Ex.: Ju" />
      </label>
      <label className="block font-semibold text-navy-900">
        WhatsApp
        <input name="whatsapp" defaultValue={whatsapp} inputMode="tel" maxLength={20} className="input mt-1.5" />
      </label>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn-press min-h-11 rounded-xl bg-primary px-5 font-semibold text-on-primary disabled:opacity-60">
          {pending ? "Salvando..." : "Salvar"}
        </button>
        <p role="status" className="text-sm">
          {state.error ? <span className="text-red-700">{state.error}</span> : state.ok ? <span className="text-emerald-700 dark:text-emerald-300">Salvo.</span> : null}
        </p>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {} as AuthState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.message) ref.current?.reset();
  }, [state]);
  const fe = state.fieldErrors ?? {};
  return (
    <form ref={ref} action={action} className="space-y-4" noValidate>
      <label className="block font-semibold text-navy-900">
        Nova senha
        <input name="password" type="password" autoComplete="new-password" className="input mt-1.5" aria-invalid={fe.password ? true : undefined} />
        {fe.password ? <span className="mt-1 block text-sm font-medium text-red-700">{fe.password}</span> : null}
      </label>
      <label className="block font-semibold text-navy-900">
        Repita a nova senha
        <input name="confirm" type="password" autoComplete="new-password" className="input mt-1.5" aria-invalid={fe.confirm ? true : undefined} />
        {fe.confirm ? <span className="mt-1 block text-sm font-medium text-red-700">{fe.confirm}</span> : null}
      </label>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn-press min-h-11 rounded-xl border border-line px-5 font-semibold hover:bg-tint disabled:opacity-60">
          {pending ? "Trocando..." : "Trocar senha"}
        </button>
        <p role="status" className="text-sm">
          {state.error ? <span className="text-red-700">{state.error}</span> : state.message ? <span className="text-emerald-700 dark:text-emerald-300">{state.message}</span> : null}
        </p>
      </div>
    </form>
  );
}
