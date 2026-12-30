"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Asistencia from "./Asistencia";
import AsistenciaForm from "./AsistenciaForm";
import BaseDatos from "./BaseDatos";
import Fichas from "./Fichas";
import Visitacion from "./Visitacion";
import VisitaForm from "./VisitaForm";
import Distribucion from "./Distribucion";
import Reparto from "./Reparto";
import Cumpleanos from "./Cumpleanos";
import CampamentoDB from "./CampamentoDB";
import Calendario from "./Calendario";
import EventoForm from "./EventoForm";
import Metas from "./Metas";
import { logoutAction } from "@/app/actions";
import { dmy, type ClassData } from "@/lib/types";

const TABS = [
  ["asistencia", "Asistencia"], ["basedatos", "Base de Datos"], ["visitacion", "Visitación"],
  ["distribucion", "Distribución"], ["cumpleanos", "Cumpleaños"], ["campamento", "Campamento"],
  ["calendario", "Calendario"], ["metas", "Metas"],
];

export default function Dashboard({ data, director, classes }: { data: ClassData; director: boolean; classes: { id: string; name: string }[] }) {
  const [tab, setTab] = useState("asistencia");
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
      <header className="text-white shadow-lg bg-[#0F1C36]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          {clase.id === "kairos" && <Image src="/logo-kairos.png" alt="Kairós" width={52} height={52} className="rounded-lg" />}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold tracking-wide">{clase.name}</h1>
            <p className="text-sm text-[#F5B83D]">{clase.ages} · Panel de Seguimiento</p>
          </div>
          {director && <Link href="/director" className="text-sm underline">Todas las clases</Link>}
          <form action={logoutAction}><button className="text-sm underline cursor-pointer">Salir</button></form>
        </div>
        <div className="max-w-6xl mx-auto px-2 flex gap-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
          {TABS.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className="shrink-0 px-4 py-2.5 text-sm font-medium rounded-t-lg cursor-pointer"
              style={{ backgroundColor: tab === id ? "#f6f3ec" : "transparent", color: tab === id ? "#0F1C36" : "#F5B83D" }}>
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-3 sm:px-4 py-4 space-y-6 flex-1">
        {tab === "asistencia" && <><AsistenciaForm data={data} /><Asistencia data={data.meetings.map((m) => ({ fecha: dmy(m.day), asistentes: m.names }))} /></>}
        {tab === "basedatos" && <><Fichas data={data} classes={director ? classes : []} /><BaseDatos data={conFicha} jovenes={jovenes} /></>}
        {tab === "visitacion" && <><VisitaForm data={data} /><Visitacion data={data.visits.map((v) => ({ fecha: dmy(v.day), maestro: v.teacher, alumno: v.student, periodo: v.period ?? "", descripcion: v.description ?? "", peticiones: v.prayer ?? "" }))} /></>}
        {tab === "distribucion" && <><Reparto data={data} /><Distribucion distribucion={distribucion} jovenes={jovenes} colores={Object.fromEntries(teachers.map((t) => [t.name, t.color]))} /></>}
        {tab === "cumpleanos" && <Cumpleanos data={miembros} />}
        {tab === "campamento" && <CampamentoDB data={data} />}
        {tab === "calendario" && <><EventoForm data={data} director={director} /><Calendario error={null} eventos={data.events.map((e) => ({ id: String(e.id), titulo: e.title, inicio: e.at_time ? `${e.day}T${e.at_time}:00` : e.day, fin: "", todoElDia: !e.at_time, lugar: e.place ?? "", descripcion: e.description ?? "" }))} /></>}
        {tab === "metas" && <Metas data={data} />}
      </main>
    </div>
  );
}
