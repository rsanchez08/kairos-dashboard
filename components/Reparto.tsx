"use client";
import { assignTeacher, addTeacher, removeTeacher } from "@/app/actions";
import type { ClassData } from "@/lib/types";
import { Panel, Field, Confirm, input, btn } from "./ui";

export default function Reparto({ data }: { data: ClassData }) {
  const id = data.clase.id;
  return (
    <>
      <Panel title="Maestros de la clase" open={data.teachers.length === 0}>
        <form action={addTeacher.bind(null, id)} className="grid sm:grid-cols-4 gap-3 items-end">
          <Field label="Nombre"><input name="name" required className={input} /></Field>
          <Field label="Género"><select name="gender" className={input}><option value="M">Hombre</option><option value="F">Mujer</option></select></Field>
          <Field label="Color"><input type="color" name="color" defaultValue="#0F1C36" className={input + " h-10"} /></Field>
          <button className={btn}>Agregar maestro</button>
        </form>
        {data.teachers.map((t) => (
          <div key={t.id} className="flex justify-between text-sm py-1 mt-1">
            <span>{t.name}</span>
            <Confirm text={`¿Quitar a ${t.name}? Sus jóvenes quedan sin asignar.`} onYes={() => removeTeacher(id, t.id)}>Quitar</Confirm>
          </div>
        ))}
      </Panel>
      <Panel title="Repartir jóvenes" open>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
          {data.students.map((s) => (
            <label key={s.id} className="flex items-center justify-between gap-2 text-sm border rounded-lg px-3 py-2">
              <span>{s.name}</span>
              <select
                value={s.teacher_id ?? ""}
                onChange={(e) => assignTeacher(id, s.id, Number(e.target.value) || null)}
                className="border rounded px-2 py-1 text-xs"
              >
                <option value="">Sin asignar</option>
                {data.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
          ))}
          {data.students.length === 0 && <p className="text-sm text-slate-500">Agregá jóvenes en Base de Datos.</p>}
        </div>
      </Panel>
    </>
  );
}
