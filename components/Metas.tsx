"use client";
import { addGoal, saveProgress, deleteGoal } from "@/app/actions";
import type { ClassData, Indicator } from "@/lib/types";
import { Panel, Field, Confirm, input, btn } from "./ui";

const T = ["Marzo", "Junio", "Setiembre", "Diciembre"];
const last = (i: Indicator) => [...i.q].reverse().find((v) => v !== null) ?? 0;
const pct = (i: Indicator) => (i.meta ? Math.min(100, Math.round((Number(last(i)) / i.meta) * 100)) : 0);

export default function Metas({ data }: { data: ClassData }) {
  const id = data.clase.id;
  return (
    <div className="space-y-4">
      <Panel title="Agregar meta">
        <form action={addGoal.bind(null, id)} className="grid sm:grid-cols-2 gap-3">
          <Field label="Meta"><input name="title" required className={input} /></Field>
          <Field label="Responsable"><input name="owner" className={input} /></Field>
          <Field label="S · ¿Qué exactamente?"><textarea name="s" className={input} /></Field>
          <Field label="A · ¿Cómo se logra?"><textarea name="a" className={input} /></Field>
          <Field label="R · ¿Por qué importa?"><textarea name="r" className={input} /></Field>
          <Field label="M · ¿Qué se cuenta?"><input name="indicator" required className={input} /></Field>
          <Field label="Número a llegar"><input type="number" name="meta" required min="1" className={input} /></Field>
          <Field label="Unidad"><input name="unit" placeholder="jóvenes, %…" className={input} /></Field>
          <Field label="T · Fecha límite"><input name="due" placeholder="31 dic 2027" className={input} /></Field>
          <button className={btn}>Guardar meta</button>
        </form>
      </Panel>
      {data.goals.map((g, n) => (
        <div key={g.id} className="bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold">{n + 1}. {g.title}</h3>
          {g.owner && <p className="text-xs text-[#B8841A]">{g.owner}</p>}
          {g.indicators.map((i, k) => (
            <div key={k} className="mt-2">
              <div className="flex justify-between text-sm"><span>{i.n}</span><span>{last(i)} / {i.meta} {i.u}</span></div>
              <div className="h-2 rounded bg-slate-200"><div className="h-2 rounded bg-[#B8841A]" style={{ width: `${pct(i)}%` }} /></div>
              {i.fecha && <p className="text-xs text-slate-400">Para: {i.fecha}</p>}
            </div>
          ))}
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-[#B8841A]">Anotar avance trimestral y ver detalle</summary>
            <p className="mt-2 whitespace-pre-line text-slate-600">{[g.s && `S: ${g.s}`, g.a && `A: ${g.a}`, g.r && `R: ${g.r}`].filter(Boolean).join("\n")}</p>
            <form key={JSON.stringify(g.indicators)} action={saveProgress.bind(null, id, g.id)} className="space-y-2 mt-2">
              {g.indicators.map((i, k) => (
                <div key={k}>
                  <p>{i.n}</p>
                  <div className="grid grid-cols-4 gap-2">
                    {T.map((t, x) => <Field key={t} label={t}><input type="number" step="any" name={`q${k}_${x}`} defaultValue={i.q[x] ?? ""} className={input} /></Field>)}
                  </div>
                </div>
              ))}
              <Field label="Nota"><textarea name="note" defaultValue={g.note ?? ""} className={input} /></Field>
              <button className={btn}>Guardar avance</button>
            </form>
            <div className="mt-2"><Confirm text="¿Borrar esta meta y su avance?" onYes={() => deleteGoal(id, g.id)}>Borrar meta</Confirm></div>
          </details>
        </div>
      ))}
      {data.goals.length === 0 && <p className="text-center text-sm text-slate-500 py-8">Esta clase todavía no tiene metas.</p>}
    </div>
  );
}
