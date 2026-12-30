"use client";
import { useState } from "react";
import { saveStudent, removeStudent, moveStudent } from "@/app/actions";
import type { ClassData, Student } from "@/lib/types";
import { Panel, Field, Confirm, input, btn, link } from "./ui";

type Clase = { id: string; name: string };
const yn = (v: boolean | null) => (v === null ? "" : v ? "si" : "no");

export function Ficha({ data, s, classes, done, soloDatos }: { data: ClassData; s?: Student; classes: Clase[]; done: () => void; soloDatos?: boolean }) {
  const text = (label: string, name: keyof Student, type = "text") => (
    <Field label={label}><input type={type} name={name} defaultValue={(s?.[name] as string) ?? ""} className={input} /></Field>
  );
  const sel = (label: string, name: string, value: string | number | null | undefined, options: [string | number, string][]) => (
    <Field label={label}>
      <select name={name} defaultValue={value ?? ""} className={input}>
        <option value="">—</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </Field>
  );
  const siNo: [string, string][] = [["si", "Sí"], ["no", "No"]];
  return (
    <>
      <form action={async (f) => { await saveStudent(data.clase.id, f); done(); }} className="grid sm:grid-cols-3 gap-3">
        {s && <input type="hidden" name="id" value={s.id} />}
        <Field label="Nombre"><input name="name" required defaultValue={s?.name} className={input} /></Field>
        {sel("Género", "gender", s?.gender, [["M", "Hombre"], ["F", "Mujer"]])}
        {sel("Maestro", "teacher_id", s?.teacher_id, data.teachers.map((t) => [t.id, t.name]))}
        {sel("Nivel", "level", s?.level, [[1, "Nuevo creyente"], [2, "Nuevo miembro"], [3, "Servidor fiel"], [4, "Maduro espiritualmente"]])}
        {sel("Bautizado", "baptized", yn(s?.baptized ?? null), siNo)}
        {text("Teléfono", "phone")}
        {text("Dirección", "address")}
        {text("Nacimiento", "birth_date", "date")}
        {text("Salvación", "saved_date")}
        {text("Bautismo (fecha o nota)", "baptism_date")}
        {sel("Sirve en ministerio", "serves", yn(s?.serves ?? null), siNo)}
        {text("Ministerios", "ministries")}
        {sel("Discipulado", "discipleship", s?.discipleship, [["Lo estoy llevando", "Lo está llevando"], ["Ya lo llevé", "Ya lo llevó"], ["No", "No"]])}
        {text("Con quién", "discipled_by")}
        <button className={btn}>Guardar</button>
      </form>
      {s && !soloDatos && (
        <div className="flex flex-wrap gap-4 items-center mt-3">
          <Confirm text={`¿Quitar a ${s.name} de la clase? Su historial se conserva.`} onYes={() => { removeStudent(data.clase.id, s.id); done(); }}>Quitar de la clase</Confirm>
          {classes.length > 0 && (
            <form action={async (f) => { await moveStudent(data.clase.id, s.id, f); done(); }} className="flex gap-2 items-center">
              <select name="to" required className={input}><option value="">Pasar a otra clase…</option>{classes.filter((c) => c.id !== data.clase.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <button className={link}>Pasar</button>
            </form>
          )}
        </div>
      )}
    </>
  );
}

export default function Fichas({ data, classes }: { data: ClassData; classes: Clase[] }) {
  const [id, setId] = useState<number | null>(null);
  const [n, setN] = useState(0);
  const s = data.students.find((x) => x.id === id);
  return (
    <Panel title="Agregar o editar jóvenes">
      <Field label="Ficha">
        <select value={id ?? ""} onChange={(e) => setId(Number(e.target.value) || null)} className={input}>
          <option value="">+ Joven nuevo</option>
          {data.students.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </Field>
      <div className="mt-3" key={`${id}-${n}`}>
        <Ficha data={data} s={s} classes={classes} done={() => { setId(null); setN((v) => v + 1); }} />
      </div>
    </Panel>
  );
}
