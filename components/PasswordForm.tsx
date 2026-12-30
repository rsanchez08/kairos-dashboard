"use client";
import { useActionState, useRef } from "react";
import { setClassPassword } from "@/app/actions";
import { input, link } from "./ui";

// Sin letras ni números que se confundan (l, 1, o, 0). El abecedario tiene 32 signos: reparto parejo.
const ABC = "abcdefghijkmnpqrstuvwxyz23456789";
const generar = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => ABC[b % ABC.length]).join("");

export default function PasswordForm({ classId, has, label }: { classId: string; has: boolean; label?: string }) {
  const [msg, action, pending] = useActionState(setClassPassword, null);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer text-[#0f766e]">{label ?? (has ? "Cambiar contraseña de maestros" : "Crear contraseña de maestros")}</summary>
      <form action={action} className="flex gap-2 mt-2 items-center">
        <input type="hidden" name="class_id" value={classId} />
        <input ref={ref} type="password" name="password" minLength={8} required autoComplete="new-password" placeholder="Mínimo 8" className={input} />
        <button type="button" className={link} onClick={() => { if (ref.current) { ref.current.type = "text"; ref.current.value = generar(); } }}>Generar</button>
        <button disabled={pending} className={link}>Guardar</button>
      </form>
      <p className="mt-1 text-xs text-slate-500">Si usás Generar, copiala antes de Guardar: no se vuelve a mostrar.</p>
      {msg && <p className="mt-1">{msg}</p>}
    </details>
  );
}
