"use client";

import { useState } from "react";

type Visita = {
  fecha: string; maestro: string; alumno: string;
  periodo: string; descripcion: string; peticiones: string;
};

export default function Visitacion({ data }: { data: Visita[] }) {
  const [search, setSearch] = useState("");
  const [filtroMaestro, setFiltroMaestro] = useState("Todos");

  const maestros = ["Todos", ...Array.from(new Set(data.map((v) => v.maestro).filter(Boolean))).sort()];

  const filtered = data.filter((v) => {
    const matchSearch =
      v.alumno.toLowerCase().includes(search.toLowerCase()) ||
      v.maestro.toLowerCase().includes(search.toLowerCase());
    const matchMaestro = filtroMaestro === "Todos" || v.maestro === filtroMaestro;
    return matchSearch && matchMaestro;
  });

  const sorted = [...filtered].sort((a, b) => {
    const parseD = (s: string) => {
      const [d, m, y] = s.split("/").map(Number);
      return new Date(y, m - 1, d).getTime();
    };
    return parseD(b.fecha) - parseD(a.fecha);
  });

  const porMaestro = maestros.slice(1).map((m) => ({
    nombre: m,
    total: data.filter((v) => v.maestro === m).length,
  })).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      {/* Stats por líder */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {porMaestro.map((m) => (
          <div key={m.nombre} className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-xs font-medium uppercase tracking-wide mb-1" style={{ color: "#B8841A" }}>{m.nombre}</p>
            <p className="text-3xl font-bold" style={{ color: "#0F1C36" }}>{m.total}</p>
            <p className="text-xs mt-1" style={{ color: "#94a3b8" }}>visitas</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-4 flex gap-3 flex-wrap">
        <input
          type="text"
          placeholder="Buscar por alumno o maestro..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-48 border rounded-lg px-3 py-2 text-sm outline-none"
          style={{ borderColor: "#F5B83D" }}
        />
        <select
          value={filtroMaestro}
          onChange={(e) => setFiltroMaestro(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm outline-none"
          style={{ borderColor: "#F5B83D" }}
        >
          {maestros.map((m) => <option key={m}>{m}</option>)}
        </select>
        <span className="text-sm self-center" style={{ color: "#64748b" }}>
          {sorted.length} visitas
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {sorted.map((v, i) => (
          <div key={i} className="bg-white rounded-xl shadow p-4">
            <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
              <div>
                <span className="font-semibold" style={{ color: "#0F1C36" }}>{v.alumno}</span>
                <span className="text-sm ml-2" style={{ color: "#B8841A" }}>con {v.maestro}</span>
              </div>
              <div className="flex gap-2 text-xs flex-wrap">
                <span className="px-2 py-1 rounded-full bg-slate-100" style={{ color: "#64748b" }}>{v.fecha}</span>
                {v.periodo && (
                  <span className="px-2 py-1 rounded-full text-white" style={{ backgroundColor: "#B8841A" }}>{v.periodo}</span>
                )}
              </div>
            </div>
            {v.descripcion && (
              <p className="text-sm mt-1" style={{ color: "#475569" }}>{v.descripcion}</p>
            )}
            {v.peticiones && (
              <div className="mt-2 p-2 rounded-lg" style={{ backgroundColor: "#f0f7ff" }}>
                <p className="text-xs font-medium mb-1" style={{ color: "#B8841A" }}>🙏 Petición de oración</p>
                <p className="text-xs" style={{ color: "#64748b" }}>{v.peticiones}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
