"use client";

import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";

type AsistenciaRow = { fecha: string; asistentes: string[] };

function parseDate(fecha: string): Date | null {
  const parts = fecha.split("/");
  if (parts.length === 3) {
    const [d, m, y] = parts.map(Number);
    return new Date(y, m - 1, d);
  }
  return null;
}

function getWeekNumber(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

export default function Asistencia({ data }: { data: AsistenciaRow[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<"todo" | "mes" | "semana">("todo");
  const [mesSeleccionado, setMesSeleccionado] = useState<number>(() => new Date().getMonth());
  const [semanaSeleccionada, setSemanaSeleccionada] = useState<number>(() => getWeekNumber(new Date()));

  const sorted = useMemo(() =>
    [...data].sort((a, b) => {
      const da = parseDate(a.fecha), db = parseDate(b.fecha);
      return (da?.getTime() ?? 0) - (db?.getTime() ?? 0);
    }), [data]);

  const filtered = useMemo(() => {
    if (filtro === "todo") return sorted;
    return sorted.filter((r) => {
      const d = parseDate(r.fecha);
      if (!d) return false;
      if (filtro === "mes") return d.getMonth() === mesSeleccionado;
      if (filtro === "semana") return getWeekNumber(d) === semanaSeleccionada;
      return true;
    });
  }, [sorted, filtro, mesSeleccionado, semanaSeleccionada]);

  const chartData = filtered.map((r) => {
    const d = parseDate(r.fecha);
    const label = d ? `${d.getDate()}/${d.getMonth() + 1}` : r.fecha;
    return { fecha: label, cantidad: r.asistentes.length };
  });

  const promedio = filtered.length
    ? Math.round(filtered.reduce((s, r) => s + r.asistentes.length, 0) / filtered.length)
    : 0;
  const maximo = filtered.length ? Math.max(...filtered.map((r) => r.asistentes.length)) : 0;
  const ultima = filtered[filtered.length - 1];
  const selectedSession = selectedIndex !== null ? filtered[selectedIndex] : null;

  // Get unique weeks in data
  const semanas = Array.from(new Set(
    sorted.map((r) => { const d = parseDate(r.fecha); return d ? getWeekNumber(d) : null; })
      .filter(Boolean)
  )).sort((a, b) => a! - b!) as number[];

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-4 flex flex-wrap gap-3 items-center">
        <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: "#F5B83D" }}>
          {(["todo","mes","semana"] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFiltro(f); setSelectedIndex(null); }}
              className="px-4 py-2 text-sm font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: filtro === f ? "#0F1C36" : "white",
                color: filtro === f ? "white" : "#B8841A",
              }}
            >
              {f === "todo" ? "Todo" : f === "mes" ? "Mes" : "Semana"}
            </button>
          ))}
        </div>

        {filtro === "mes" && (
          <select
            value={mesSeleccionado}
            onChange={(e) => { setMesSeleccionado(Number(e.target.value)); setSelectedIndex(null); }}
            className="border rounded-lg px-3 py-2 text-sm outline-none"
            style={{ borderColor: "#F5B83D" }}
          >
            {MESES.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
        )}

        {filtro === "semana" && (
          <select
            value={semanaSeleccionada}
            onChange={(e) => { setSemanaSeleccionada(Number(e.target.value)); setSelectedIndex(null); }}
            className="border rounded-lg px-3 py-2 text-sm outline-none"
            style={{ borderColor: "#F5B83D" }}
          >
            {semanas.map((s) => <option key={s} value={s}>Semana {s}</option>)}
          </select>
        )}

        <span className="text-sm ml-auto" style={{ color: "#64748b" }}>
          {filtered.length} reunión{filtered.length !== 1 ? "es" : ""}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <StatCard label="Última sesión" value={ultima?.asistentes.length ?? 0} sub={ultima?.fecha ?? ""} />
        <StatCard label="Promedio" value={promedio} sub="asistentes por reunión" />
        <StatCard label="Máximo" value={maximo} sub="en una reunión" />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl shadow p-3 sm:p-5">
        <h2 className="font-semibold mb-1" style={{ color: "#0F1C36" }}>Asistencia por reunión</h2>
        <p className="text-xs mb-4" style={{ color: "#94a3b8" }}>Haz clic en una barra para ver los asistentes</p>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} onClick={(e) => {
            const idx = e?.activeTooltipIndex;
            if (typeof idx === "number") {
              setSelectedIndex(idx === selectedIndex ? null : idx);
            }
          }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="fecha" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="cantidad" radius={[4, 4, 0, 0]} name="Asistentes" style={{ cursor: "pointer" }}>
              {chartData.map((_, i) => (
                <Cell
                  key={i}
                  fill={i === selectedIndex ? "#0F1C36" : "#B8841A"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Selected session detail */}
      {selectedSession && (
        <div className="bg-white rounded-xl shadow p-5 border-2" style={{ borderColor: "#0F1C36" }}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold" style={{ color: "#0F1C36" }}>
              Reunión del {selectedSession.fecha}
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-sm px-3 py-1 rounded-full text-white" style={{ backgroundColor: "#B8841A" }}>
                {selectedSession.asistentes.length} asistentes
              </span>
              <button onClick={() => setSelectedIndex(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer text-lg leading-none">✕</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedSession.asistentes.map((a, i) => (
              <span key={i} className="text-sm px-3 py-1 rounded-full" style={{ backgroundColor: "#f6f3ec", color: "#0F1C36" }}>
                {a}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* List */}
      <div className="bg-white rounded-xl shadow p-3 sm:p-5">
        <h2 className="font-semibold mb-4" style={{ color: "#0F1C36" }}>Historial</h2>
        <div className="space-y-3">
          {[...filtered].reverse().map((r, i) => (
            <div
              key={i}
              className="border rounded-lg p-3 cursor-pointer transition-colors"
              style={{ borderColor: "#e2e8f0", backgroundColor: "white" }}
              onClick={() => setSelectedIndex(filtered.length - 1 - i === selectedIndex ? null : filtered.length - 1 - i)}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-sm" style={{ color: "#0F1C36" }}>{r.fecha}</span>
                <span className="text-xs px-2 py-1 rounded-full text-white" style={{ backgroundColor: "#B8841A" }}>
                  {r.asistentes.length} asistentes
                </span>
              </div>
              <p className="text-sm" style={{ color: "#64748b" }}>{r.asistentes.join(" · ")}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className="bg-white rounded-xl shadow p-3 sm:p-5 text-center">
      <p className="text-[10px] sm:text-xs font-medium uppercase tracking-wide mb-1" style={{ color: "#B8841A" }}>{label}</p>
      <p className="text-3xl sm:text-4xl font-bold" style={{ color: "#0F1C36" }}>{value}</p>
      <p className="text-xs mt-1" style={{ color: "#94a3b8" }}>{sub}</p>
    </div>
  );
}
