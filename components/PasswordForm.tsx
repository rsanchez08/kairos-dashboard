"use client";
import { useActionState } from "react";
import { setClassPassword } from "@/app/actions";
import { input, link } from "./ui";

export default function PasswordForm({ classId, has }: { classId: string; has: boolean }) {
  const [msg, action, pending] = useActionState(setClassPassword, null);
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer text-[#B8841A]">{has ? "Cambiar contraseña de maestros" : "Crear contraseña de maestros"}</summary>
      <form action={action} className="flex gap-2 mt-2 items-center">
        <input type="hidden" name="class_id" value={classId} />
        <input type="password" name="password" minLength={8} required autoComplete="new-password" placeholder="Mínimo 8" className={input} />
        <button disabled={pending} className={link}>Guardar</button>
      </form>
      {msg && <p className="mt-1">{msg}</p>}
    </details>
  );
}
