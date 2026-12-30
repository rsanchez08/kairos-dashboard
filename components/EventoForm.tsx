"use client";
import { addEvent, deleteEvent } from "@/app/actions";
import { dmy, type ClassData } from "@/lib/types";
import { Panel, Field, Confirm, input, btn } from "./ui";

export default function EventoForm({ data, director }: { data: ClassData; director: boolean }) {
  return (
    <Panel title="Agregar o borrar fechas">
      <form action={addEvent.bind(null, data.clase.id)} className="grid sm:grid-cols-2 gap-3">
        <Field label="Título"><input name="title" required className={input} /></Field>
        <Field label="Fecha"><input type="date" name="day" required className={input} /></Field>
        <Field label="Hora (opcional)"><input type="time" name="at_time" className={input} /></Field>
        <Field label="Lugar"><input name="place" className={input} /></Field>
        <Field label="Detalle"><input name="description" className={input} /></Field>
        {director && <label className="text-sm flex gap-2 items-center"><input type="checkbox" name="all" />Para todas las clases</label>}
        <button className={btn}>Agregar fecha</button>
      </form>
      <div className="mt-3">
        {data.events.map((e) => (
          <div key={e.id} className="flex justify-between text-sm py-1">
            <span>{dmy(e.day)} · {e.title}{e.class_id === null && " (todas las clases)"}</span>
            {(director || e.class_id !== null) && <Confirm text="¿Borrar esta fecha?" onYes={() => deleteEvent(data.clase.id, e.id)}>Borrar</Confirm>}
          </div>
        ))}
      </div>
    </Panel>
  );
}
