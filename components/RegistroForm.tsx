"use client";
import Image from "next/image";
import { startTransition, useActionState } from "react";
import { sendRegistration } from "@/app/actions";
import { Field, input, btn } from "./ui";

export default function RegistroForm({ classes, clase }: { classes: { id: string; name: string; ages: string }[]; clase: string }) {
  const [estado, action, pending] = useActionState(sendRegistration, null);
  const siNo = (label: string, name: string) => (
    <Field label={label}><select name={name} className={input}><option value="">—</option><option value="si">Sí</option><option value="no">No</option></select></Field>
  );
  const text = (label: string, name: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <Field label={label}><input name={name} className={input} {...extra} /></Field>
  );
  return (
    <main className="max-w-md mx-auto w-full px-3 py-6 space-y-4">
      <header className="flex items-center gap-3 rounded-2xl p-4 text-white bg-gradient-to-br from-[#10434f] via-[#14606a] to-[#1b7f74]">
        <Image src="/logo-mano.png" alt="" width={48} height={48} />
        <div><h1 className="text-lg font-bold">Mis datos</h1><p className="text-xs text-sky-200">Ministerio Juvenil IBBA</p></div>
      </header>
      {estado?.ok ? (
        <p className="bg-white rounded-xl shadow p-6 text-center text-[#14505c] font-semibold">¡Listo! Recibimos tus datos.</p>
      ) : (
        // onSubmit en vez de action: así no se borra lo escrito si hay un error
        <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => action(f)); }} className="bg-white rounded-xl shadow p-4 space-y-3">
          <p className="text-xs text-slate-500">Tus datos solo los ven los maestros y directores de jóvenes. Si sos menor de edad, llenalo con permiso de tus papás.</p>
          <Field label="Mi clase *">
            <select name="class_id" defaultValue={clase} required className={input}>
              <option value="">Escogé tu clase…</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.ages})</option>)}
            </select>
          </Field>
          {text("Nombre y apellidos *", "name", { required: true, autoComplete: "name" })}
          <Field label="Género"><select name="gender" className={input}><option value="">—</option><option value="M">Hombre</option><option value="F">Mujer</option></select></Field>
          {text("Teléfono *", "phone", { required: true, type: "tel", autoComplete: "tel" })}
          {text("Fecha de nacimiento *", "birth_date", { required: true, type: "date" })}
          {text("Dirección", "address")}
          {text("¿Cuándo fuiste salvo? (año o fecha)", "saved_date")}
          {siNo("¿Estás bautizado?", "baptized")}
          {text("Fecha de bautismo", "baptism_date")}
          {siNo("¿Servís en algún ministerio?", "serves")}
          {text("¿En cuáles?", "ministries")}
          <Field label="Discipulado">
            <select name="discipleship" className={input}><option value="">—</option><option value="Lo estoy llevando">Lo estoy llevando</option><option value="Ya lo llevé">Ya lo llevé</option><option value="No">No</option></select>
          </Field>
          {text("¿Con quién?", "discipled_by")}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
          {estado && <p role="alert" className="text-sm text-red-700">{estado.msg}</p>}
          <button disabled={pending} className={`${btn} w-full`}>{pending ? "Enviando…" : "Enviar mis datos"}</button>
        </form>
      )}
    </main>
  );
}
