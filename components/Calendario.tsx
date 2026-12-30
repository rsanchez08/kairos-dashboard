"use client";
import { useState } from "react";

export type EventoCal = {
  id: string; titulo: string; inicio: string; fin: string;
  todoElDia: boolean; lugar: string; descripcion: string;
};

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const ZONA = "America/Costa_Rica";
/** Fecha AAAA-MM-DD en hora de Costa Rica (los de día completo ya vienen así). */
const diaDe = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(d);
const hora = (e: EventoCal) => e.todoElDia ? "Todo el día"
  : new Date(e.inicio.length === 19 ? e.inicio + "-06:00" : e.inicio).toLocaleTimeString("es-CR", { timeZone: ZONA, hour: "numeric", minute: "2-digit" });
const dia = (e: EventoCal) => e.todoElDia || e.inicio.length === 19 ? e.inicio.slice(0, 10) : diaDe(new Date(e.inicio));

function Aviso({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
      {error === "sin-calendario" ? "Falta conectar el calendario de Google de la iglesia." : "No se pudo leer el calendario de Google."}
    </p>
  );
}

export default function Calendario({ eventos, error }: { eventos: EventoCal[]; error: string | null }) {
  const hoy = diaDe(new Date());
  const [mes, setMes] = useState(hoy.slice(0, 7));
  const [elegido, setElegido] = useState(hoy);
  const [y, m] = mes.split("-").map(Number);
  const vacios = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const porDia = new Map<string, EventoCal[]>();
  for (const e of eventos) porDia.set(dia(e), [...(porDia.get(dia(e)) ?? []), e]);
  const mover = (n: number) => {
    const nuevo = new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
    setMes(nuevo);
    setElegido(nuevo === hoy.slice(0, 7) ? hoy : `${nuevo}-01`);
  };
  const lista = porDia.get(elegido) ?? [];
  const flecha = "rounded-full w-9 h-9 bg-white/15 hover:bg-white/25 text-lg cursor-pointer";

  return (
    <div className="space-y-4">
      <Aviso error={error} />
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 text-white bg-[#14505c]">
          <button type="button" aria-label="Mes anterior" onClick={() => mover(-1)} className={flecha}>‹</button>
          <h2 className="font-bold">{MESES[m - 1]} {y}</h2>
          <button type="button" aria-label="Mes siguiente" onClick={() => mover(1)} className={flecha}>›</button>
        </div>
        <div className="grid grid-cols-7 text-center text-[11px] uppercase text-[#0f766e] py-2">
          {["dom","lun","mar","mié","jue","vie","sáb"].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-px bg-slate-200 border-t border-slate-200">
          {Array.from({ length: vacios }, (_, i) => <div key={`v${i}`} className="bg-slate-50" />)}
          {Array.from({ length: total }, (_, i) => {
            const k = `${mes}-${String(i + 1).padStart(2, "0")}`;
            const del = porDia.get(k) ?? [];
            return (
              <button key={k} type="button" onClick={() => setElegido(k)} aria-pressed={elegido === k}
                aria-label={`${i + 1} de ${MESES[m - 1]}, ${del.length} eventos`}
                className={`min-h-14 sm:min-h-24 min-w-0 p-1 flex flex-col items-stretch gap-0.5 cursor-pointer ${elegido === k ? "bg-sky-100" : "bg-white"}`}>
                <span className={`self-center text-sm w-6 h-6 leading-6 rounded-full ${k === hoy ? "bg-[#14505c] text-white font-bold" : "text-slate-700"}`}>{i + 1}</span>
                {del.slice(0, 2).map((e) => <span key={e.id} className="truncate rounded bg-[#0f766e] text-white text-[9px] sm:text-xs px-1 text-left">{e.titulo}</span>)}
                {del.length > 2 && <span className="text-[9px] text-slate-500">+{del.length - 2}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-4 space-y-3">
        <h3 className="font-semibold text-[#14505c]">{Number(elegido.slice(8))} de {MESES[Number(elegido.slice(5, 7)) - 1].toLowerCase()}</h3>
        {lista.length === 0 && <p className="text-sm text-slate-500">No hay eventos este día.</p>}
        {lista.map((e) => (
          <div key={e.id} className="border-l-4 border-[#0f766e] pl-3">
            <p className="font-semibold text-[#14505c]">{e.titulo}</p>
            <p className="text-xs text-slate-500">{hora(e)}{e.lugar && ` · ${e.lugar}`}</p>
            {e.descripcion && <p className="text-sm mt-1 whitespace-pre-line text-slate-600">{e.descripcion}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
