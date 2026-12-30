"use client";
import { campAddNew, campTeacher, campSave, campRemove } from "@/app/actions";
import type { ClassData, CampSignup } from "@/lib/types";
import { Panel, Field, Confirm, input, btn } from "./ui";

const colones = (n: number) => "₡" + n.toLocaleString("es-CR");
const paid = (c: CampSignup) => c.payments + c.sales + c.class_help + c.fair + c.donations;
const owes = (c: CampSignup) => (c.paid_full ? 0 : Math.max(0, c.cost - paid(c)));

export default function CampamentoDB({ data }: { data: ClassData }) {
  const id = data.clase.id;
  const rows = data.camp;
  const columns = [{ id: null as number | null, name: "Sin asignar", color: "#64748b" }, ...data.teachers];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[["Inscritos", String(rows.length)], ["Pagados", String(rows.filter((r) => owes(r) === 0).length)], ["Faltante", colones(rows.filter((r) => r.confirmed).reduce((a, r) => a + owes(r), 0))]].map(([l, v]) => (
          <div key={l} className="bg-white rounded-xl shadow p-3">
            <p className="text-xs uppercase text-[#0f766e]">{l}</p>
            <p className="text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      <Panel title="➕ Agregar joven al campamento">
        <div className="space-y-4">
          <form action={campAddNew.bind(null, id)} className="grid sm:grid-cols-[1fr_auto_auto] gap-2 items-end">
            <Field label="Nombre"><input name="name" required className={input} /></Field>
            <Field label="Género"><select name="gender" required className={input}><option value="">—</option><option value="M">Hombre</option><option value="F">Mujer</option></select></Field>
            <button className={btn}>+ Agregar</button>
          </form>
        </div>
      </Panel>

      <div className="grid md:grid-cols-2 gap-4">
        {columns.map((t) => {
          const list = rows.filter((r) => r.camp_teacher_id === t.id);
          return (
            <div key={t.id ?? 0} className="bg-white rounded-xl shadow overflow-hidden">
              <div className="px-4 py-3 text-white font-semibold flex justify-between" style={{ backgroundColor: t.color }}>
                <span>{t.name}</span><span className="text-sm">{list.length}</span>
              </div>
              <div className="p-3 space-y-2">
                {list.map((c) => (
                  <details key={c.id} className="border rounded-lg px-3 py-2 text-sm">
                    <summary className="cursor-pointer flex justify-between gap-2">
                      <span>{c.name}{!c.confirmed && " (no va)"}</span>
                      <span className={owes(c) ? "text-slate-500" : "text-green-700 font-semibold"}>{owes(c) ? `debe ${colones(owes(c))}` : "Pagó ✓"}</span>
                    </summary>
                    <div className="mt-3 space-y-3">
                      <Field label="Maestro de seguimiento en el campa">
                        <select value={c.camp_teacher_id ?? ""} onChange={(e) => campTeacher(id, c.id, Number(e.target.value) || null)} className={input}>
                          <option value="">Sin asignar</option>
                          {data.teachers.filter((x) => !c.gender || x.gender === c.gender).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                        </select>
                      </Field>
                      <form key={JSON.stringify(c)} action={campSave.bind(null, id, c.id)} className="grid grid-cols-2 gap-2">
                        <Field label="Nombre"><input name="name" required defaultValue={c.name} className={input} /></Field>
                        <Field label="Género"><select name="gender" defaultValue={c.gender ?? ""} className={input}><option value="">—</option><option value="M">Hombre</option><option value="F">Mujer</option></select></Field>
                        {([["cost", "Costo"], ["payments", "Abonos"], ["sales", "Ventas igle"], ["class_help", "Ayuda clase"], ["fair", "Feria"], ["donations", "Donaciones"]] as const).map(([k, l]) => (
                          <Field key={k} label={l}><input type="number" min="0" name={k} defaultValue={c[k]} className={input} /></Field>
                        ))}
                        {([["confirmed", "Confirmado"], ["permit", "Permiso entregado"], ["paid_full", "Ya pagó todo"]] as const).map(([k, l]) => (
                          <label key={k} className="flex gap-2 items-center"><input type="checkbox" name={k} defaultChecked={c[k]} />{l}</label>
                        ))}
                        <Field label="Notas de pago"><input name="notes" defaultValue={c.notes ?? ""} className={input} /></Field>
                        <button className={btn}>Guardar</button>
                      </form>
                      <Confirm text={`¿Sacar a ${c.name} del campamento? Se borran sus pagos.`} onYes={() => campRemove(id, c.id)}>Sacar del campamento</Confirm>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
