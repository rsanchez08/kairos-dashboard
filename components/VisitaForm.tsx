"use client";
import { addVisit, deleteVisit } from "@/app/actions";
import { dmy, type ClassData } from "@/lib/types";
import { Panel, Field, Confirm, input, btn } from "./ui";

export default function VisitaForm({ data }: { data: ClassData }) {
  return (
    <>
      <Panel title="Registrar visitación">
        <form action={addVisit.bind(null, data.clase.id)} className="grid sm:grid-cols-2 gap-3">
          <Field label="Joven"><select name="student_id" required className={input}><option value="">Elegir…</option>{data.students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Maestro"><select name="teacher_id" required className={input}><option value="">Elegir…</option>{data.teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
          <Field label="Fecha"><input type="date" name="day" required className={input} /></Field>
          <Field label="Periodo"><input name="period" className={input} /></Field>
          <Field label="Descripción"><textarea name="description" className={input} /></Field>
          <Field label="Peticiones de oración"><textarea name="prayer" className={input} /></Field>
          <button className={btn}>Guardar visita</button>
        </form>
      </Panel>
      {data.visits.length > 0 && (
        <Panel title="Borrar una visita mal registrada">
          {data.visits.map((v) => (
            <div key={v.id} className="flex justify-between text-sm py-1">
              <span>{dmy(v.day)} · {v.student} con {v.teacher}</span>
              <Confirm text="¿Borrar esta visita?" onYes={() => deleteVisit(data.clase.id, v.id)}>Borrar</Confirm>
            </div>
          ))}
        </Panel>
      )}
    </>
  );
}
