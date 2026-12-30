"use client";
import { useActionState } from "react";
import { loginAction } from "@/app/actions";
import { Field, input } from "./ui";
import Gafete from "./Gafete";

export default function LoginForm({ classes }: { classes: { id: string; name: string; ages: string }[] }) {
  const [error, action, pending] = useActionState(loginAction, null);
  return (
    <main className="min-h-screen bg-white flex flex-col md:flex-row items-center md:justify-center gap-6 md:gap-24 overflow-x-hidden px-4 pb-10">
      <div className="self-center md:self-start"><Gafete /></div>
      <form action={action} className="acceso w-full max-w-sm space-y-4 md:self-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-[#0f766e]">Bienvenidos</h1>
          <p className="text-sm text-slate-500">Seguimiento de las clases de jóvenes</p>
        </div>
        <hr className="border-slate-200" />
        <Field label="Entrar como">
          <select name="account" required className={input}>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.ages})</option>)}
            <option value="director">Directores</option>
            <option value="admin">Administrador</option>
          </select>
        </Field>
        <Field label="Contraseña"><input type="password" name="password" required autoComplete="current-password" className={input} /></Field>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="w-full rounded-full bg-[#1f2933] py-3.5 font-semibold text-white cursor-pointer hover:bg-black active:scale-[.98] transition disabled:opacity-60">Entrar</button>
      </form>
    </main>
  );
}
