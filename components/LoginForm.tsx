"use client";
import { useActionState } from "react";
import Image from "next/image";
import { loginAction } from "@/app/actions";
import { Field, input, btn } from "./ui";

export default function LoginForm({ classes }: { classes: { id: string; name: string; ages: string }[] }) {
  const [error, action, pending] = useActionState(loginAction, null);
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-[#f1f3f5]">
      <form action={action} className="bg-white rounded-xl p-6 w-full max-w-sm space-y-4">
        <Image src="/logo-mj.png" alt="Jóvenes IBBA" width={130} height={180} className="mx-auto h-44 w-auto" priority />
        <h1 className="text-xl font-bold text-center">Ministerio Juvenil IBBA</h1>
        <Field label="Entrar como">
          <select name="account" required className={input}>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.ages})</option>)}
            <option value="director">Directores</option>
          </select>
        </Field>
        <Field label="Contraseña"><input type="password" name="password" required autoComplete="current-password" className={input} /></Field>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={pending} className={btn + " w-full"}>Entrar</button>
      </form>
    </main>
  );
}
