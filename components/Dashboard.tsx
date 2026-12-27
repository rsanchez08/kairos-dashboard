"use client";

import { useState } from "react";
import Image from "next/image";
import Asistencia from "./Asistencia";
import BaseDatos from "./BaseDatos";
import Visitacion from "./Visitacion";
import Distribucion from "./Distribucion";
import Cumpleanos from "./Cumpleanos";
import Campamento from "./Campamento";
import Calendario, { type EventoCal } from "./Calendario";

export type DashboardData = {
  asistencia: { fecha: string; asistentes: string[] }[];
  miembros: {
    nombre: string; telefono: string; direccion: string;
    nacimiento: string; salvacion: string; bautismo: string;
    sirveministerio: string; ministerios: string;
    discipulado: string; conQuienDiscipulado: string;
  }[];
  visitas: {
    fecha: string; maestro: string; alumno: string;
    periodo: string; descripcion: string; peticiones: string;
  }[];
  distribucion: Record<string, { nombre: string; noBautizado: boolean }[]>;
  jovenes: { nombre: string; nivel: string; noBautizado: boolean }[];
  eventos: EventoCal[];
  calendarioError: string | null;
};

const TABS = [
  { id: "asistencia", label: "Asistencia" },
  { id: "basedatos", label: "Base de Datos" },
  { id: "visitacion", label: "Visitación" },
  { id: "distribucion", label: "Distribución" },
  { id: "cumpleanos", label: "Cumpleaños" },
  { id: "campamento", label: "Campamento" },
  { id: "calendario", label: "Calendario" },
];

export default function Dashboard({ data }: { data: DashboardData }) {
  const [tab, setTab] = useState("asistencia");

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header style={{ backgroundColor: "#0F1C36" }} className="text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4 flex items-center gap-3 sm:gap-4">
            <Image src="/logo-kairos.png" alt="Kairós" width={52} height={52} className="rounded-lg" />
          <div>
            <h1 className="text-2xl font-bold tracking-wide">KAIROS</h1>
            <p style={{ color: "#F5B83D" }} className="text-sm">Panel de Seguimiento</p>
          </div>
        </div>
        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-2 sm:px-4 flex gap-1 pb-0 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="shrink-0 px-4 sm:px-5 py-2.5 text-sm font-medium rounded-t-lg transition-colors cursor-pointer"
              style={{
                backgroundColor: tab === t.id ? "#f6f3ec" : "transparent",
                color: tab === t.id ? "#0F1C36" : "#F5B83D",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto w-full px-3 sm:px-4 py-4 sm:py-6 flex-1">
        {tab === "asistencia" && <Asistencia data={data.asistencia} />}
        {tab === "basedatos" && <BaseDatos data={data.miembros} jovenes={data.jovenes} />}
        {tab === "visitacion" && <Visitacion data={data.visitas} />}
        {tab === "distribucion" && <Distribucion distribucion={data.distribucion} jovenes={data.jovenes} />}
        {tab === "cumpleanos" && <Cumpleanos data={data.miembros} />}
        {tab === "campamento" && <Campamento />}
        {tab === "calendario" && <Calendario eventos={data.eventos} error={data.calendarioError} />}
      </main>

      <footer className="text-center py-3 text-xs" style={{ color: "#B8841A" }}>
        Kairós · Actualizado en tiempo real desde Google Sheets
      </footer>
    </div>
  );
}
