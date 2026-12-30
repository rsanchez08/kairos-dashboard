"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Asistencia from "./Asistencia";
import AsistenciaForm from "./AsistenciaForm";
import BaseDatos from "./BaseDatos";
import Fichas, { Ficha } from "./Fichas";
import Solicitudes from "./Solicitudes";
import Visitacion from "./Visitacion";
import VisitaForm from "./VisitaForm";
import Distribucion from "./Distribucion";
import Reparto from "./Reparto";
import Cumpleanos from "./Cumpleanos";
import { Nuevos, Proximos } from "./Cambios";
import CampamentoDB from "./CampamentoDB";
import Calendario from "./Calendario";
import type { Google } from "@/lib/calendar";
import Metas from "./Metas";
import { logoutAction } from "@/app/actions";
import { dmy, type ClassData } from "@/lib/types";

const TABS = [
  ["asistencia", "Asistencia"], ["basedatos", "Base de Datos"], ["visitacion", "Visitación"],
  ["distribucion", "Distribución"], ["cumpleanos", "Cumpleaños"], ["campamento", "Campamento"],
  ["calendario", "Calendario General"], ["metas", "Metas"],
];

// Logo propio de cada clase; las que no tienen usan el de Jóvenes IBBA
const LOGOS: Record<string, { src: string; className?: string }> = {
  kairos: { src: "/logo-kairos.png", className: "rounded-full" },
  moriah: { src: "/logo-moriah.png", className: "rounded-full bg-white p-0.5" },
};

export default function Dashboard({ data, director, classes, google }: { data: ClassData; director: boolean; classes: { id: string; name: string }[]; google: Google }) {
  const [tab, setTab] = useState("asistencia");
  const [editando, setEditando] = useState<number | null>(null);
  const { clase, students, teachers } = data;

  const miembros = students.map((s) => ({
    nombre: s.name, telefono: s.phone ?? "", direccion: s.address ?? "", nacimiento: dmy(s.birth_date),
    salvacion: s.saved_date ?? "", bautismo: s.baptism_date ?? "",
    sirveministerio: s.serves ? "Sí" : "No", ministerios: s.ministries ?? "",
    discipulado: s.discipleship ?? "", conQuienDiscipulado: s.discipled_by ?? "",
  }));
  const jovenes = students.map((s) => ({ nombre: s.name, nivel: String(s.level ?? 0), noBautizado: s.baptized === false }));
  const distribucion = Object.fromEntries(teachers.map((t) => [
    t.name, students.filter((s) => s.teacher_id === t.id).map((s) => ({ nombre: s.name, noBautizado: s.baptized === false })),
  ]));
  // "En base de datos" = fichas con al menos teléfono o fecha de nacimiento
  const conFicha = miembros.filter((m) => m.telefono || m.nacimiento);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 text-white bg-gradient-to-br from-[#10434f] via-[#14606a] to-[#1b7f74] shadow-md">
        <div className="max-w-6xl mx-auto px-4 pt-3 flex items-center gap-3">
          <Image src={LOGOS[clase.id]?.src ?? "/logo-mano.png"} alt={clase.name} width={44} height={44} className={LOGOS[clase.id]?.className} />
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold leading-tight truncate">{clase.name}</h1>
            <p className="text-xs text-sky-200">{clase.ages} · {students.length} jóvenes · {teachers.length} maestros</p>
          </div>
          <div className="flex gap-1 text-xs font-medium">
            {director && <Link href="/director" className="rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5">Clases</Link>}
            <form action={logoutAction}><button className="rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 cursor-pointer">Salir</button></form>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-3 py-3 flex gap-1.5 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map(([id, label]) => (
            <button key={id} aria-current={tab === id ? "page" : undefined}
              onClick={(e) => { setTab(id); e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); }}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium cursor-pointer transition ${tab === id ? "bg-white text-[#10434f] shadow" : "text-sky-100 hover:bg-white/15"}`}>
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto w-full px-3 sm:px-4 py-4 space-y-6 flex-1">
        <Nuevos data={data} />
        {tab === "asistencia" && <><AsistenciaForm data={data} /><Asistencia data={data.meetings.map((m) => ({ fecha: dmy(m.day), asistentes: m.names }))} /></>}
        {tab === "basedatos" && <><Solicitudes data={data} /><Fichas data={data} classes={director ? classes : []} /><BaseDatos data={conFicha} todos={miembros.map((m, i) => ({ ...m, id: students[i].id }))} jovenes={jovenes} onEditar={(n) => setEditando(students.find((s) => s.name === n)?.id ?? null)} /></>}
        {tab === "visitacion" && <><VisitaForm data={data} /><Visitacion data={data.visits.map((v) => ({ fecha: dmy(v.day), maestro: v.teacher, alumno: v.student, periodo: v.period ?? "", descripcion: v.description ?? "", peticiones: v.prayer ?? "" }))} /></>}
        {tab === "distribucion" && <><Reparto data={data} /><Distribucion distribucion={distribucion} jovenes={jovenes} colores={Object.fromEntries(teachers.map((t) => [t.name, t.color]))} /></>}
        {tab === "cumpleanos" && <><Proximos data={data} /><Cumpleanos data={miembros} /></>}
        {tab === "campamento" && <CampamentoDB data={data} />}
        {tab === "calendario" && <><Calendario error={google.error} eventos={[...google.eventos, ...data.events.map((e) => ({ id: String(e.id), titulo: e.title, inicio: e.at_time ? `${e.day}T${e.at_time}:00` : e.day, fin: "", todoElDia: !e.at_time, lugar: e.place ?? "", descripcion: e.description ?? "" }))].sort((a, b) => new Date(a.todoElDia ? a.inicio + "T00:00:00" : a.inicio).getTime() - new Date(b.todoElDia ? b.inicio + "T00:00:00" : b.inicio).getTime())} /></>}
        {tab === "metas" && <Metas data={data} />}
        {students.filter((s) => s.id === editando).map((s) => (
          <div key={s.id} role="dialog" aria-label={`Editar a ${s.name}`} className="fixed inset-0 z-20 bg-black/50 overflow-y-auto p-3">
            <div className="max-w-2xl mx-auto bg-white rounded-xl p-4 space-y-3">
              <div className="flex justify-between gap-3"><h2 className="font-semibold text-[#14505c]">Editar a {s.name}</h2><button type="button" onClick={() => setEditando(null)} className="underline text-sm cursor-pointer">Cerrar</button></div>
              <Ficha data={data} s={s} classes={director ? classes : []} done={() => setEditando(null)} />
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
