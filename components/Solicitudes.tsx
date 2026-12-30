"use client";
import { useState } from "react";
import { acceptRegistration, discardRegistration } from "@/app/actions";
import { dmy, type ClassData, type Registration } from "@/lib/types";
import { Panel, Confirm, input, btn, link } from "./ui";

const palabras = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/\s+/).filter(Boolean);

function Envio({ data, r }: { data: ClassData; r: Registration }) {
  const nombre = palabras(r.name);
  const parecidos = data.students.filter((s) => palabras(s.name).every((p) => nombre.includes(p)));
  const detalle: [string, string | null][] = [
    ["Teléfono", r.phone], ["Nacimiento", dmy(r.birth_date)], ["Dirección", r.address], ["Salvación", r.saved_date],
    ["Bautismo", r.baptism_date ?? (r.baptized === null ? null : r.baptized ? "Sí" : "No")],
    ["Ministerios", r.ministries ?? (r.serves === null ? null : r.serves ? "Sí sirve" : "No sirve")],
    ["Discipulado", r.discipleship], ["Con quién", r.discipled_by],
  ];
  return (
    <div className="border border-[#d5dfe4] rounded-xl p-3 space-y-2">
      <p className="font-semibold text-[#14505c]">{r.name}</p>
      <p className="text-xs text-slate-500">{detalle.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(" · ")}</p>
      <form action={acceptRegistration.bind(null, data.clase.id, r.id)} className="flex gap-2 items-center">
        <select name="student_id" defaultValue={parecidos.length === 1 ? parecidos[0].id : ""} className={input}>
          <option value="">Crear ficha nueva</option>
          {data.students.map((s) => <option key={s.id} value={s.id}>Actualizar: {s.name}</option>)}
        </select>
        <button className={btn}>Aceptar</button>
      </form>
      <Confirm text={`¿Descartar los datos de ${r.name}?`} onYes={() => discardRegistration(data.clase.id, r.id)}>Descartar</Confirm>
    </div>
  );
}

export default function Solicitudes({ data }: { data: ClassData }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    const url = `${window.location.origin}/formulario?clase=${data.clase.id}`;
    try { await navigator.clipboard.writeText(url); setCopiado(true); } catch { window.prompt("Copiá el enlace:", url); }
  };
  const n = data.registrations.length;
  return (
    <Panel title={`Formulario para los jóvenes${n ? ` · ${n} por revisar` : ""}`} open={n > 0}>
      <div className="space-y-3">
        <button type="button" className={link} onClick={copiar}>{copiado ? "Enlace copiado ✓" : "Copiar enlace del formulario"}</button>
        {n === 0 && <p className="text-sm text-slate-500">No hay envíos pendientes.</p>}
        {data.registrations.map((r) => <Envio key={r.id} data={data} r={r} />)}
      </div>
    </Panel>
  );
}
