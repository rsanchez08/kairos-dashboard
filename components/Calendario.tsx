"use client";

export type EventoCal = {
  id: string; titulo: string; inicio: string; fin: string;
  todoElDia: boolean; lugar: string; descripcion: string;
};

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DIAS = ["dom","lun","mar","mié","jue","vie","sáb"];

function parse(s: string, todoElDia: boolean) {
  // Los eventos de día completo vienen como YYYY-MM-DD: evitar corrimiento de zona horaria.
  return todoElDia ? new Date(s + "T00:00:00") : new Date(s);
}

export default function Calendario({ eventos, error }: { eventos: EventoCal[]; error: string | null }) {
  if (error === "sin-calendario" || error === "sin-acceso") {
    return (
      <div className="bg-white rounded-xl border p-8 text-center" style={{ borderColor: "#e2e8f0" }}>
        <p className="text-4xl mb-2">📅</p>
        <p className="font-semibold" style={{ color: "#14505c" }}>
          {error === "sin-calendario" ? "Aún no hay un calendario conectado" : "No se pudo leer el calendario"}
        </p>
        <p className="text-sm mt-1" style={{ color: "#64748b" }}>
          {error === "sin-calendario"
            ? "Falta configurar el ID del Google Calendar de Kairós."
            : "Revisa que el calendario esté compartido con la cuenta de servicio del panel."}
        </p>
      </div>
    );
  }
  if (eventos.length === 0) {
    return <p className="text-center py-12 text-sm" style={{ color: "#64748b" }}>No hay fechas próximas en el calendario.</p>;
  }

  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const items = eventos.map((e) => ({ ...e, d: parse(e.inicio, e.todoElDia) }));
  const proximos = items.filter((e) => e.d >= hoy);
  const grupos = new Map<string, typeof items>();
  for (const e of proximos) {
    const k = `${e.d.getFullYear()}-${e.d.getMonth()}`;
    grupos.set(k, [...(grupos.get(k) ?? []), e]);
  }
  const sig = proximos[0];

  return (
    <div className="space-y-6">
      {sig && (
        <div className="rounded-xl p-5 text-white" style={{ backgroundColor: "#14505c" }}>
          <p className="text-xs uppercase tracking-widest" style={{ color: "#7dd3fc" }}>Próxima fecha</p>
          <p className="text-xl font-bold mt-1">{sig.titulo}</p>
          <p className="text-sm opacity-80">
            {DIAS[sig.d.getDay()]} {sig.d.getDate()} de {MESES[sig.d.getMonth()].toLowerCase()}
            {!sig.todoElDia && ` · ${sig.d.toLocaleTimeString("es-CR", { hour: "numeric", minute: "2-digit" })}`}
            {sig.lugar && ` · ${sig.lugar}`}
          </p>
        </div>
      )}
      {[...grupos.entries()].map(([k, lista]) => {
        const [y, m] = k.split("-").map(Number);
        return (
          <section key={k}>
            <h2 className="font-bold mb-2" style={{ color: "#14505c" }}>{MESES[m]} {y}</h2>
            <div className="bg-white rounded-xl border divide-y" style={{ borderColor: "#e2e8f0" }}>
              {lista.map((e) => (
                <div key={e.id} className="flex gap-4 p-4 items-start">
                  <div className="w-12 text-center shrink-0 rounded-lg py-1" style={{ backgroundColor: "#f1f3f5" }}>
                    <div className="text-xs" style={{ color: "#0f766e" }}>{DIAS[e.d.getDay()]}</div>
                    <div className="text-lg font-bold" style={{ color: "#14505c" }}>{e.d.getDate()}</div>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold" style={{ color: "#14505c" }}>{e.titulo}</p>
                    <p className="text-xs" style={{ color: "#64748b" }}>
                      {e.todoElDia ? "Todo el día" : e.d.toLocaleTimeString("es-CR", { hour: "numeric", minute: "2-digit" })}
                      {e.lugar && ` · ${e.lugar}`}
                    </p>
                    {e.descripcion && <p className="text-sm mt-1 whitespace-pre-line" style={{ color: "#475569" }}>{e.descripcion}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
