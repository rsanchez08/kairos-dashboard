"use client";

import { useState, useMemo } from "react";

type Miembro = { nombre: string; nacimiento: string; [key: string]: string };

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DIAS_SEMANA = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

function parseBirthday(s: string): { day: number; month: number; year: number } | null {
  if (!s) return null;
  const parts = s.split("/");
  if (parts.length < 3) return null;
  const [d, m, y] = parts.map(Number);
  if (!d || !m || !y) return null;
  return { day: d, month: m - 1, year: y };
}

function calcAge(birth: { day: number; month: number; year: number }, referenceYear: number) {
  return referenceYear - birth.year;
}

function daysUntilBirthday(birth: { day: number; month: number }, today: Date): number {
  const next = new Date(today.getFullYear(), birth.month, birth.day);
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  return Math.ceil((next.getTime() - today.getTime()) / 86400000);
}

export default function Cumpleanos({ data }: { data: Miembro[] }) {
  const today = new Date();
  const [mes, setMes] = useState(today.getMonth());
  const [anio] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const birthdays = useMemo(() =>
    data
      .map((m) => ({ ...m, birth: parseBirthday(m.nacimiento) }))
      .filter((m) => m.birth !== null) as (Miembro & { birth: { day: number; month: number; year: number } })[],
    [data]
  );

  // Upcoming birthdays (next 30 days)
  const proximos = useMemo(() => {
    return birthdays
      .map((m) => ({ ...m, dias: daysUntilBirthday(m.birth, today) }))
      .filter((m) => m.dias <= 30)
      .sort((a, b) => a.dias - b.dias);
  }, [birthdays]);

  // Birthdays in selected month
  const delMes = useMemo(() =>
    birthdays
      .filter((m) => m.birth.month === mes)
      .sort((a, b) => a.birth.day - b.birth.day),
    [birthdays, mes]
  );

  // Calendar grid
  const primerDia = new Date(anio, mes, 1).getDay();
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();
  const birthdaysByDay = useMemo(() => {
    const map: Record<number, typeof delMes> = {};
    delMes.forEach((m) => {
      if (!map[m.birth.day]) map[m.birth.day] = [];
      map[m.birth.day].push(m);
    });
    return map;
  }, [delMes]);

  const selectedBirthdays = selectedDay ? birthdaysByDay[selectedDay] ?? [] : [];

  return (
    <div className="space-y-6">
      {/* Próximos cumpleaños */}
      {proximos.length > 0 && (
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold mb-3" style={{ color: "#14505c" }}>
            🎂 Próximos 30 días
          </h2>
          <div className="flex flex-wrap gap-3">
            {proximos.map((m, i) => {
              const edad = calcAge(m.birth, anio);
              const esHoy = m.dias === 0;
              return (
                <div key={i} className="flex items-center gap-3 border rounded-xl px-4 py-3"
                  style={{ borderColor: esHoy ? "#f97316" : "#e2e8f0", backgroundColor: esHoy ? "#fff7ed" : "white", minWidth: "200px" }}>
                  <div className="text-center w-10 shrink-0">
                    <p className="text-lg font-bold" style={{ color: esHoy ? "#f97316" : "#14505c" }}>{m.birth.day}</p>
                    <p className="text-xs" style={{ color: "#94a3b8" }}>{MESES[m.birth.month].slice(0,3)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: "#14505c" }}>{m.nombre}</p>
                    <p className="text-xs" style={{ color: "#0f766e" }}>
                      {esHoy ? "¡Hoy!" : `En ${m.dias} día${m.dias !== 1 ? "s" : ""}`} · cumple {edad} años
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Month selector + Calendar */}
      <div className="bg-white rounded-xl shadow p-5">
        {/* Nav */}
        <div className="flex items-center justify-between mb-5">
          <button onClick={() => { setMes((m) => (m + 11) % 12); setSelectedDay(null); }}
            className="px-3 py-1 rounded-lg cursor-pointer text-sm font-medium"
            style={{ backgroundColor: "#f1f3f5", color: "#14505c" }}>← Ant</button>
          <h2 className="font-semibold text-lg" style={{ color: "#14505c" }}>
            {MESES[mes]} {anio}
            <span className="text-sm font-normal ml-2" style={{ color: "#0f766e" }}>
              ({delMes.length} cumpleaños)
            </span>
          </h2>
          <button onClick={() => { setMes((m) => (m + 1) % 12); setSelectedDay(null); }}
            className="px-3 py-1 rounded-lg cursor-pointer text-sm font-medium"
            style={{ backgroundColor: "#f1f3f5", color: "#14505c" }}>Sig →</button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-1">
          {DIAS_SEMANA.map((d) => (
            <div key={d} className="text-center text-xs font-medium py-2" style={{ color: "#94a3b8" }}>{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
          {Array.from({ length: primerDia }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: diasEnMes }).map((_, i) => {
            const day = i + 1;
            const hasBirthday = !!birthdaysByDay[day];
            const isToday = day === today.getDate() && mes === today.getMonth();
            const isSelected = day === selectedDay;
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(isSelected ? null : day)}
                className="relative aspect-square flex flex-col items-center justify-center rounded-lg text-sm transition-colors cursor-pointer"
                style={{
                  backgroundColor: isSelected ? "#14505c" : isToday ? "#e0f0ff" : hasBirthday ? "#fff0f0" : "transparent",
                  color: isSelected ? "white" : "#14505c",
                  fontWeight: isToday || hasBirthday ? "600" : "400",
                }}
              >
                {day}
                {hasBirthday && (
                  <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: isSelected ? "white" : "#f97316" }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected day detail */}
        {selectedBirthdays.length > 0 && (
          <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: "#f1f3f5" }}>
            {selectedBirthdays.map((m, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="font-medium text-sm" style={{ color: "#14505c" }}>{m.nombre}</span>
                <span className="text-sm" style={{ color: "#0f766e" }}>
                  cumple {calcAge(m.birth, anio)} años
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lista del mes */}
      {delMes.length > 0 && (
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold mb-4" style={{ color: "#14505c" }}>
            Cumpleaños en {MESES[mes]}
          </h2>
          <div className="space-y-2">
            {delMes.map((m, i) => {
              const edad = calcAge(m.birth, anio);
              const esHoy = m.birth.day === today.getDate() && mes === today.getMonth();
              return (
                <div key={i} className="flex items-center justify-between border rounded-lg px-4 py-3"
                  style={{ borderColor: esHoy ? "#f97316" : "#e2e8f0", backgroundColor: esHoy ? "#fff7ed" : "white" }}>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold w-8 text-center" style={{ color: "#0f766e" }}>{m.birth.day}</span>
                    <span className="text-sm font-medium" style={{ color: "#14505c" }}>{m.nombre}</span>
                    {esHoy && <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: "#f97316" }}>¡Hoy!</span>}
                  </div>
                  <span className="text-sm" style={{ color: "#64748b" }}>{edad} años</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {delMes.length === 0 && (
        <div className="bg-white rounded-xl shadow p-10 text-center" style={{ color: "#94a3b8" }}>
          No hay cumpleaños registrados en {MESES[mes]}
        </div>
      )}
    </div>
  );
}
