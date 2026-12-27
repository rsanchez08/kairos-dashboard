"use client";

import { useState } from "react";

const NIVEL_LABELS: Record<string, { label: string; color: string }> = {
  "1": { label: "Nuevo creyente",         color: "#B8841A" },
  "2": { label: "Nuevo miembro",          color: "#0d9488" },
  "3": { label: "Servidor fiel",          color: "#16a34a" },
  "4": { label: "Maduro espiritualmente", color: "#7c3aed" },
};

const LIDER_COLORS: Record<string, string> = {
  Kevin: "#0F1C36",
  René: "#B8841A",
  Cristina: "#F5B83D",
  Karol: "#0f766e",
};

type JovenEntry = { nombre: string; noBautizado: boolean };

export default function Distribucion({
  distribucion,
  jovenes,
}: {
  distribucion: Record<string, JovenEntry[]>;
  jovenes: { nombre: string; nivel: string; noBautizado: boolean }[];
}) {
  const [filtroNivel, setFiltroNivel] = useState("Todos");
  const [filtroLider, setFiltroLider] = useState("Todos");
  const [search, setSearch] = useState("");

  const noBautizadoCount = jovenes.filter((j) => j.noBautizado).length;
  const nivelCount = jovenes.reduce<Record<string, number>>((acc, j) => {
    acc[j.nivel] = (acc[j.nivel] ?? 0) + 1;
    return acc;
  }, {});

  const lideres = Object.keys(distribucion);

  // Build a lookup: youth name → leader
  const liderByJoven: Record<string, string> = {};
  for (const [lider, lista] of Object.entries(distribucion)) {
    for (const j of lista) {
      if (j.nombre) liderByJoven[j.nombre.trim()] = lider;
    }
  }

  const filteredJovenes = jovenes.filter((j) => {
    const matchNivel = filtroNivel === "Todos"
      ? true
      : filtroNivel === "No bautizado"
      ? j.noBautizado
      : j.nivel === filtroNivel;
    const matchLider = filtroLider === "Todos" || liderByJoven[j.nombre.trim()] === filtroLider;
    const matchSearch = j.nombre.toLowerCase().includes(search.toLowerCase());
    return matchNivel && matchLider && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow p-4 text-center">
          <p className="text-xs font-medium uppercase tracking-wide mb-1 leading-tight" style={{ color: "#f97316" }}>
            No bautizado
          </p>
          <p className="text-4xl font-bold" style={{ color: "#0F1C36" }}>{noBautizadoCount}</p>
        </div>
        {Object.entries(NIVEL_LABELS).map(([n, { label, color }]) => (
          <div key={n} className="bg-white rounded-xl shadow p-4 text-center">
            <p className="text-xs font-medium uppercase tracking-wide mb-1 leading-tight" style={{ color }}>
              {label}
            </p>
            <p className="text-4xl font-bold" style={{ color: "#0F1C36" }}>{nivelCount[n] ?? 0}</p>
          </div>
        ))}
      </div>

      {/* Grupos por líder */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(distribucion).map(([lider, jovenesList]) => (
          <div key={lider} className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-5 py-3 flex justify-between items-center" style={{ backgroundColor: LIDER_COLORS[lider] ?? "#0F1C36" }}>
              <h3 className="text-white font-semibold">{lider}</h3>
              <span className="text-white text-sm opacity-80">{jovenesList.length} jóvenes</span>
            </div>
            <ul className="divide-y" style={{ borderColor: "#f1f5f9" }}>
              {jovenesList.filter((j) => j.nombre).map((j, i) => (
                <li key={i} className="px-5 py-2 flex items-center justify-between gap-2">
                  <span className="text-sm" style={{ color: "#475569" }}>{j.nombre}</span>
                  {j.noBautizado && (
                    <span className="text-xs px-2 py-0.5 rounded-full shrink-0 text-white" style={{ backgroundColor: "#f97316" }}>
                      No bautizado
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Lista completa con filtros */}
      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="font-semibold mb-4" style={{ color: "#0F1C36" }}>
          Lista completa · {jovenes.length} jóvenes
        </h2>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            type="text"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-36 border rounded-lg px-3 py-2 text-sm outline-none"
            style={{ borderColor: "#F5B83D" }}
          />
          <select
            value={filtroLider}
            onChange={(e) => setFiltroLider(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm outline-none"
            style={{ borderColor: "#F5B83D" }}
          >
            <option value="Todos">Todos los líderes</option>
            {lideres.map((l) => <option key={l}>{l}</option>)}
          </select>
          <select
            value={filtroNivel}
            onChange={(e) => setFiltroNivel(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm outline-none"
            style={{ borderColor: "#F5B83D" }}
          >
            <option value="Todos">Todos los niveles</option>
            <option value="No bautizado">No bautizado</option>
            {Object.entries(NIVEL_LABELS).map(([n, { label }]) => (
              <option key={n} value={n}>{label}</option>
            ))}
          </select>
          <span className="text-sm self-center" style={{ color: "#64748b" }}>
            {filteredJovenes.length} resultados
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {filteredJovenes.map((j, i) => {
            const nivel = NIVEL_LABELS[j.nivel];
            return (
              <div key={i} className="flex items-center justify-between border rounded-lg px-3 py-2 gap-2" style={{ borderColor: "#e2e8f0" }}>
                <div className="min-w-0">
                  <span className="text-sm truncate block" style={{ color: "#0F1C36" }}>{j.nombre}</span>
                  {liderByJoven[j.nombre.trim()] && (
                    <span className="text-xs" style={{ color: "#94a3b8" }}>{liderByJoven[j.nombre.trim()]}</span>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {j.noBautizado && (
                    <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: "#f97316" }}>
                      No bautizado
                    </span>
                  )}
                  {nivel && (
                    <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: nivel.color }}>
                      {nivel.label}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
