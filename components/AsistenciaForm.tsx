"use client";
import { useState } from "react";
import { saveAttendance, deleteMeeting } from "@/app/actions";
import type { ClassData } from "@/lib/types";
import { dmy } from "@/lib/types";
import { Panel, Field, Confirm, input, btn } from "./ui";

export default function AsistenciaForm({ data }: { data: ClassData }) {
  const [day, setDay] = useState("");
  const meeting = data.meetings.find((m) => m.day === day);
  return (
    <Panel title="Pasar lista">
      <form action={saveAttendance.bind(null, data.clase.id)} className="space-y-3">
        <Field label="Fecha (si ya existe, la editás)">
          <input type="date" name="day" required value={day} onChange={(e) => setDay(e.target.value)} className={input} />
        </Field>
        <div key={day} className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {data.students.map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-sm border rounded-lg px-3 py-2">
              <input type="checkbox" name="present" value={s.id} defaultChecked={meeting?.present.includes(s.id)} />
              {s.name}
            </label>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <button className={btn}>Guardar lista</button>
          {meeting && (
            <Confirm text={`¿Borrar la reunión del ${dmy(day)}?`} onYes={() => deleteMeeting(data.clase.id, meeting.id)}>
              Borrar esta reunión
            </Confirm>
          )}
        </div>
      </form>
    </Panel>
  );
}
