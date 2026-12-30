"use client";

import { useState, useMemo } from "react";

type Miembro = {
  nombre: string; telefono: string; direccion: string;
  nacimiento: string; salvacion: string; bautismo: string;
  sirveministerio: string; ministerios: string;
  discipulado: string; conQuienDiscipulado: string;
};

type Joven = { nombre: string; nivel: string; noBautizado: boolean };

function normalize(s: string) {
  return s.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
}

function nombreEnBD(jovenNombre: string, miembros: Miembro[]): boolean {
  const jNorm = normalize(jovenNombre);
  const jParts = jNorm.split(" ").filter(Boolean);
  return miembros.some((m) => {
    const mNorm = normalize(m.nombre);
    // Match if all parts of the distribution name appear in the full BD name
    return jParts.every((part) => mNorm.includes(part));
  });
}

const DISC_COLORS: Record<string, string> = {
  "Lo estoy llevando": "#0f766e",
  "Ya lo llevé": "#16a34a",
  "No": "#94a3b8",
  "": "#94a3b8",
};

export default function BaseDatos({ data, todos, jovenes, onEditar }: { data: Miembro[]; todos: (Miembro & { id: number })[]; jovenes: Joven[]; onEditar: (nombre: string) => void }) {
  const [search, setSearch] = useState("");
  const [filtroDisc, setFiltroDisc] = useState("Todos");
  const [vistaFaltantes, setVistaFaltantes] = useState(false);

  const filtered = todos.filter((m) => {
    const matchSearch = m.nombre.toLowerCase().includes(search.toLowerCase());
    const matchDisc = filtroDisc === "Todos" || m.discipulado === filtroDisc;
    return matchSearch && matchDisc;
  });

  const enDisc = data.filter((m) => m.discipulado === "Lo estoy llevando").length;
  const sirvenMin = data.filter((m) => m.sirveministerio === "Sí").length;

  const faltantes = useMemo(() =>
    jovenes.filter((j) => !nombreEnBD(j.nombre, data)),
    [jovenes, data]
  );

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <StatCard label="En base de datos" value={data.length} />
        <StatCard label="En discipulado" value={enDisc} />
        <StatCard label="Sirven en ministerio" value={sirvenMin} />
      </div>

      {/* Toggle vista */}
      <div className="flex gap-2">
        <button
          onClick={() => setVistaFaltantes(false)}
          className="px-4 py-2 text-sm font-medium rounded-lg cursor-pointer transition-colors"
          style={{ backgroundColor: !vistaFaltantes ? "#14505c" : "#e2e8f0", color: !vistaFaltantes ? "white" : "#475569" }}
        >
          Lista ({todos.length})
        </button>
        <button
          onClick={() => setVistaFaltantes(true)}
          className="px-4 py-2 text-sm font-medium rounded-lg cursor-pointer transition-colors"
          style={{ backgroundColor: vistaFaltantes ? "#dc2626" : "#e2e8f0", color: vistaFaltantes ? "white" : "#475569" }}
        >
          Sin llenar ({faltantes.length})
        </button>
      </div>

      {!vistaFaltantes ? (
        <>
          {/* Filters */}
          <div className="bg-white rounded-xl shadow p-4 flex gap-3 flex-wrap">
            <input
              type="text"
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-48 border rounded-lg px-3 py-2 text-sm outline-none"
              style={{ borderColor: "#7dd3fc" }}
            />
            <select
              value={filtroDisc}
              onChange={(e) => setFiltroDisc(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm outline-none"
              style={{ borderColor: "#7dd3fc" }}
            >
              <option>Todos</option>
              <option>Lo estoy llevando</option>
              <option>Ya lo llevé</option>
              <option>No</option>
            </select>
            <span className="text-sm self-center" style={{ color: "#64748b" }}>{filtered.length} resultados</span>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead style={{ backgroundColor: "#14505c", color: "white" }}>
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Nombre</th>
                    <th className="px-4 py-3 text-left font-medium">Teléfono</th>
                    <th className="px-4 py-3 text-left font-medium">Nacimiento</th>
                    <th className="px-4 py-3 text-left font-medium">Bautismo</th>
                    <th className="px-4 py-3 text-left font-medium">Discipulado</th>
                    <th className="px-4 py-3 text-left font-medium">Ministerio</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                      <td className="px-4 py-3 font-medium" style={{ color: "#14505c" }}><button type="button" onClick={() => onEditar(m.nombre)} className="text-left underline cursor-pointer">{m.nombre} ✏️</button></td>
                      <td className="px-4 py-3" style={{ color: "#64748b" }}>{m.telefono}</td>
                      <td className="px-4 py-3" style={{ color: "#64748b" }}>{m.nacimiento || "—"}</td>
                      <td className="px-4 py-3" style={{ color: "#64748b" }}>{m.bautismo || "—"}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 rounded-full text-white text-xs"
                          style={{ backgroundColor: DISC_COLORS[m.discipulado] ?? "#94a3b8" }}>
                          {m.discipulado || "No"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: "#64748b", maxWidth: "200px" }}>
                        <span className="truncate block">{m.ministerios || "—"}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Faltantes */
        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-sm mb-4" style={{ color: "#64748b" }}>
            Estos {faltantes.length} jóvenes están en la distribución pero aún no han llenado la base de datos:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {faltantes.map((j, i) => (
              <div key={i} className="flex items-center justify-between border rounded-lg px-4 py-3"
                style={{ borderColor: "#fca5a5", backgroundColor: "#fff5f5" }}>
                <button type="button" onClick={() => onEditar(j.nombre)} className="text-sm font-medium text-left underline cursor-pointer" style={{ color: "#14505c" }}>{j.nombre} ✏️</button>
                {j.noBautizado && (
                  <span className="text-xs px-2 py-0.5 rounded-full text-white ml-2 shrink-0"
                    style={{ backgroundColor: "#f97316" }}>No bautizado</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl shadow p-3 sm:p-5 text-center">
      <p className="text-[10px] sm:text-xs font-medium uppercase tracking-wide mb-1" style={{ color: "#0f766e" }}>{label}</p>
      <p className="text-3xl sm:text-4xl font-bold" style={{ color: "#14505c" }}>{value}</p>
    </div>
  );
}
