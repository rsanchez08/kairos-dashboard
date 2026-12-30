"use client";
import { cambioVisto, pasarPorEdad } from "@/app/actions";
import { dmy, type ClassData } from "@/lib/types";
import { Panel, Confirm, link } from "./ui";

/** Aviso de jóvenes que acaban de llegar a la clase por cumplir años. */
export function Nuevos({ data }: { data: ClassData }) {
  const { nuevos } = data.cambios;
  if (!nuevos.length) return null;
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-2 text-sm text-amber-900">
      <p className="font-semibold">🎉 Nuevos en su clase por cumpleaños</p>
      {nuevos.map((x) => (
        <div key={x.id} className="flex justify-between gap-3">
          <span><b>{x.name}</b> ahora es de su clase: cumplió {x.age} años el {dmy(x.moved_on)} (venía de {x.from}).</span>
          <button type="button" className={link} onClick={() => cambioVisto(data.clase.id, x.id)}>Visto</button>
        </div>
      ))}
    </div>
  );
}

/** Seguimiento: quién cambia de clase en los próximos 12 meses. */
export function Proximos({ data }: { data: ClassData }) {
  const { proximos, yaLesToca, sinFecha } = data.cambios;
  return (
    <Panel title={`Cambios de clase${yaLesToca.length ? ` · ${yaLesToca.length} por pasar` : ""}`} open>
      <div className="space-y-3 text-sm">
        {yaLesToca.length > 0 && (
          <div className="space-y-1">
            <p className="font-medium text-[#14505c]">Por edad ya les toca otra clase</p>
            {yaLesToca.map((x) => (
              <div key={x.id} className="flex justify-between gap-3">
                <span>{x.name} · {x.age} años → {x.clase}</span>
                <Confirm text={`¿Pasar a ${x.name} a ${x.clase}?`} onYes={() => pasarPorEdad(data.clase.id, x.id)}>Pasar</Confirm>
              </div>
            ))}
          </div>
        )}
        <div className="space-y-1">
          <p className="font-medium text-[#14505c]">Próximos 12 meses</p>
          {proximos.length === 0 && <p className="text-slate-500">Nadie cambia de clase por ahora.</p>}
          {proximos.map((x) => <p key={x.id}>{dmy(x.fecha)} · <b>{x.name}</b> cumple {x.age} → {x.clase}</p>)}
        </div>
        {sinFecha > 0 && <p className="text-xs text-slate-500">{sinFecha} sin fecha de nacimiento: a ellos no se les puede dar seguimiento.</p>}
      </div>
    </Panel>
  );
}
