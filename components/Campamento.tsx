"use client";

import { useEffect, useState } from "react";

type Genero = "M" | "F";
type Teacher = { id: string; name: string; g: Genero; color: string };
type Student = { id: string; name: string; g: Genero; pending?: boolean };

const TEACHERS: Teacher[] = [
  { id: "kevin", name: "Kevin", g: "M", color: "#0F1C36" },
  { id: "rene", name: "René", g: "M", color: "#B8841A" },
  { id: "cristina", name: "Cristina", g: "F", color: "#9a6f12" },
  { id: "karol", name: "Karol", g: "F", color: "#0f766e" },
];

// pending: todavía sin inscribir en el sitio del campamento
const STUDENTS: Student[] = [
  { id: "randy", name: "Randy", g: "M" },
  { id: "hilarys", name: "Hilary S", g: "F" },
  { id: "hilarym", name: "Hilary M", g: "F" },
  { id: "julissa", name: "Julissa F", g: "F" },
  { id: "sefora", name: "Sefora G", g: "F" },
  { id: "nataly", name: "Nataly A", g: "F" },
  { id: "genesis", name: "Genesis S", g: "F" },
  { id: "sherly", name: "Sherly Rivera", g: "F" },
  { id: "angela", name: "Angela T", g: "F" },
  { id: "santiago", name: "Santiago Alfaro", g: "M" },
  { id: "luciana", name: "Luciana C", g: "F" },
  { id: "jorge", name: "Jorge Jarquín", g: "M" },
  { id: "valeria", name: "Valeria Valverde", g: "F" },
  { id: "mia", name: "Mia Villalobos", g: "F" },
  { id: "sara", name: "Sara Chacón", g: "F" },
  { id: "lucia", name: "Lucía Montiel", g: "F" },
  { id: "kerin", name: "Kerin Martínez", g: "M" },
  { id: "fabio", name: "Fabio Matamorros", g: "M" },
  { id: "aaron", name: "Aaron Mayorquin", g: "M" },
  { id: "raquel", name: "Raquel Fallas", g: "F" },
  { id: "mabel", name: "Mabel", g: "F" },
];

const INITIAL: Record<string, string[]> = {
  kevin: ["randy", "jorge", "kerin"],
  rene: ["santiago", "fabio", "aaron"],
  cristina: ["hilarys", "hilarym", "julissa", "sefora", "nataly", "genesis", "sherly", "mabel"],
  karol: ["angela", "luciana", "valeria", "mia", "sara", "lucia", "raquel"],
};

const KEY = "kairos-campamento-maestros-v2";
const KEY_PAID = "kairos-campamento-pagos-v1";
const MALE = "#9a6f12";
const FEMALE = "#b2557a";
const OK = "#1f7a4d";

type Assign = Record<string, string>; // studentId -> teacherId ("" = sin asignar)

function initialAssign(): Assign {
  const a: Assign = {};
  STUDENTS.forEach((s) => (a[s.id] = ""));
  for (const t of Object.keys(INITIAL)) INITIAL[t].forEach((id) => (a[id] = t));
  return a;
}

export default function Campamento() {
  const [assign, setAssign] = useState<Assign>(initialAssign);
  const [paid, setPaid] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; err: boolean } | null>(null);
  const [ready, setReady] = useState(false);

  /* Se lee el navegador después de montar para que el servidor y el cliente pinten lo mismo. */
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw) as Assign;
        const next = initialAssign();
        STUDENTS.forEach((x) => {
          const v = s[x.id];
          const t = TEACHERS.find((tt) => tt.id === v);
          if (v === "" || (t && t.g === x.g)) next[x.id] = v;
        });
        setAssign(next);
      }
      const rp = localStorage.getItem(KEY_PAID);
      if (rp) {
        const p = JSON.parse(rp) as Record<string, boolean>;
        const next: Record<string, boolean> = {};
        STUDENTS.forEach((x) => {
          if (p[x.id]) next[x.id] = true;
        });
        setPaid(next);
      }
    } catch {
      /* sin almacenamiento: se muestra el reparto inicial */
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(assign));
    } catch {}
  }, [assign, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY_PAID, JSON.stringify(paid));
    } catch {}
  }, [paid, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const canDrop = (sid: string, tid: string) => {
    if (!tid) return true;
    const s = STUDENTS.find((x) => x.id === sid);
    const t = TEACHERS.find((x) => x.id === tid);
    return !!s && !!t && s.g === t.g;
  };

  const move = (sid: string, tid: string) => {
    const s = STUDENTS.find((x) => x.id === sid);
    if (!s) return;
    if (!canDrop(sid, tid)) {
      setFlash(tid);
      setTimeout(() => setFlash(null), 700);
      setToast({
        msg: s.g === "M" ? "Los hombres van con Kevin o René." : "Las mujeres van con Cristina o Karol.",
        err: true,
      });
      return;
    }
    if ((assign[sid] ?? "") === tid) {
      setSelected(null);
      return;
    }
    setAssign((a) => ({ ...a, [sid]: tid }));
    setSelected(null);
    const t = TEACHERS.find((x) => x.id === tid);
    setToast({ msg: t ? `${s.name} con ${t.name}` : `${s.name} sin asignar`, err: false });
  };

  const togglePaid = (sid: string) => {
    const s = STUDENTS.find((x) => x.id === sid);
    setPaid((p) => {
      const n = { ...p };
      if (n[sid]) delete n[sid];
      else n[sid] = true;
      return n;
    });
    if (s) setToast({ msg: `${s.name} ${paid[sid] ? "sin pagar" : "ya pagó"}`, err: false });
  };

  const summary = () => {
    const lines = TEACHERS.map((t) => {
      const names = STUDENTS.filter((s) => assign[s.id] === t.id).map(
        (s) => s.name + (paid[s.id] ? " (pagó)" : "")
      );
      return `${t.name} (${names.length}): ${names.join(", ") || "sin jóvenes"}`;
    });
    const un = STUDENTS.filter((s) => !assign[s.id]).map((s) => s.name + (paid[s.id] ? " (pagó)" : ""));
    if (un.length) lines.push(`Sin asignar: ${un.join(", ")}`);
    return lines.join("\n");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary());
      setToast({ msg: "Lista copiada", err: false });
    } catch {
      setToast({ msg: "No se pudo copiar desde aquí.", err: true });
    }
  };

  const reset = () => {
    setAssign(initialAssign());
    setSelected(null);
    setToast({ msg: "Reparto inicial restaurado", err: false });
  };

  const totalPaid = STUDENTS.filter((s) => paid[s.id]).length;

  const renderChip = (s: Student) => {
    const isPaid = !!paid[s.id];
    return (
      <div
        key={s.id}
        draggable
        tabIndex={0}
        role="button"
        aria-label={`${s.name}, ${s.g === "M" ? "hombre" : "mujer"}${s.pending ? ", sin inscribir" : ""}, ${
          isPaid ? "ya pagó" : "sin pagar"
        }`}
        onDragStart={(e) => {
          setDragId(s.id);
          e.dataTransfer.setData("text/plain", s.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onDragEnd={() => {
          setDragId(null);
          setOverCol(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          setSelected((cur) => (cur === s.id ? null : s.id));
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setSelected((cur) => (cur === s.id ? null : s.id));
          }
        }}
        className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium select-none cursor-grab active:cursor-grabbing"
        style={{
          borderColor: "#e2e8f0",
          borderLeft: `5px solid ${s.g === "M" ? MALE : FEMALE}`,
          backgroundColor: isPaid ? "#e8f5ee" : "#f8fafc",
          color: "#0F1C36",
          opacity: dragId === s.id ? 0.4 : 1,
          outline: selected === s.id ? "3px solid #F5B83D" : "none",
          outlineOffset: 1,
        }}
      >
        <span className="min-w-0">{s.name}</span>
        <span className="ml-auto flex items-center gap-1.5 flex-wrap justify-end">
          {s.pending && (
            <span
              className="text-[11px] font-semibold uppercase tracking-wide rounded-full border px-2"
              style={{ borderColor: "#cbd5e1", color: "#64748b" }}
            >
              sin inscribir
            </span>
          )}
          <button
            type="button"
            aria-pressed={isPaid}
            title={isPaid ? "Quitar la marca de pago" : "Marcar que ya pagó"}
            onClick={(e) => {
              e.stopPropagation();
              togglePaid(s.id);
            }}
            className="text-xs font-semibold rounded-full border px-2.5 py-0.5 cursor-pointer whitespace-nowrap"
            style={{
              borderColor: isPaid ? OK : "#cbd5e1",
              backgroundColor: isPaid ? OK : "#ffffff",
              color: isPaid ? "#ffffff" : "#64748b",
            }}
          >
            {isPaid ? "Pagó ✓" : "Marcar pago"}
          </button>
        </span>
      </div>
    );
  };

  const renderColumn = ({ id, title, color, g }: { id: string; title: string; color?: string; g?: Genero }) => {
    const list = STUDENTS.filter((s) => (assign[s.id] ?? "") === id);
    const np = list.filter((s) => paid[s.id]).length;
    const droppable = !!selected && canDrop(selected, id);
    const over = overCol === id && !!dragId && canDrop(dragId, id);
    return (
      <div
        key={id || "sin-asignar"}
        onDragOver={(e) => {
          if (!dragId) return;
          e.preventDefault();
          setOverCol(id);
        }}
        onDragLeave={() => setOverCol((c) => (c === id ? null : c))}
        onDrop={(e) => {
          e.preventDefault();
          const sid = dragId || e.dataTransfer.getData("text/plain");
          setOverCol(null);
          if (sid) move(sid, id);
        }}
        onClick={() => {
          if (selected) move(selected, id);
        }}
        className="bg-white rounded-xl shadow overflow-hidden flex flex-col"
        style={{
          border: `2px ${droppable ? "dashed" : "solid"} ${
            flash === id ? "#b3261e" : over ? "#F5B83D" : "#e2e8f0"
          }`,
          backgroundColor: over ? "#eef6fb" : "#ffffff",
          minHeight: 150,
        }}
      >
        <div
          className="px-4 py-3 flex items-baseline justify-between"
          style={{ backgroundColor: color ?? "#f6f3ec", color: color ? "#ffffff" : "#0F1C36" }}
        >
          <h3 className="font-semibold">
            {title}
            {g && <span className="ml-2 text-xs font-normal opacity-80">{g === "M" ? "hombres" : "mujeres"}</span>}
          </h3>
          <span className="text-sm opacity-90 tabular-nums">
            {list.length} {list.length === 1 ? "joven" : "jóvenes"}
            {id ? ` · ${np} pagaron` : ""}
          </span>
        </div>
        <div className={id ? "p-3 flex flex-col gap-2 flex-1" : "p-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 flex-1"}>
          {list.length === 0 ? (
            <p className="text-sm" style={{ color: "#64748b" }}>
              {id ? "Soltá a alguien aquí." : "Todos tienen maestro."}
            </p>
          ) : (
            list.map((s) => renderChip(s))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow p-4 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-60">
          <h2 className="font-semibold" style={{ color: "#0F1C36" }}>
            Maestros de seguimiento del campamento
          </h2>
          <p className="text-sm" style={{ color: "#64748b" }}>
            Arrastrá a cada joven a la columna de su maestro (hombres con hombres, mujeres con mujeres), o tocá la
            tarjeta y luego la columna. Los cambios quedan guardados en este navegador.
          </p>
          <p className="text-sm font-semibold tabular-nums mt-1" style={{ color: OK }}>
            Han pagado {totalPaid} de {STUDENTS.length}.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={copy}
            className="px-4 py-2 text-sm font-medium rounded-lg border cursor-pointer"
            style={{ borderColor: "#F5B83D", color: "#0F1C36" }}
          >
            Copiar lista
          </button>
          <button
            onClick={reset}
            className="px-4 py-2 text-sm font-medium rounded-lg border cursor-pointer"
            style={{ borderColor: "#F5B83D", color: "#0F1C36" }}
          >
            Reiniciar reparto
          </button>
        </div>
      </div>

      {renderColumn({ id: "", title: "Sin asignar" })}

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide mb-2" style={{ color: "#B8841A" }}>
          Maestros hombres
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEACHERS.filter((t) => t.g === "M").map((t) => (
            renderColumn({ id: t.id, title: t.name, color: t.color, g: "M" })
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide mb-2" style={{ color: "#B8841A" }}>
          Maestras mujeres
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEACHERS.filter((t) => t.g === "F").map((t) => (
            renderColumn({ id: t.id, title: t.name, color: t.color, g: "F" })
          ))}
        </div>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 bottom-5 -translate-x-1/2 text-white text-sm px-4 py-2 rounded-lg shadow-lg"
          style={{ backgroundColor: toast.err ? "#b3261e" : "#0F1C36", maxWidth: "calc(100% - 32px)" }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
