"use client";
import { campAdd, campAddNew, campTeacher, campSave, campRemove } from "@/app/actions";
import type { ClassData, CampSignup } from "@/lib/types";
import { Ficha } from "./Fichas";
import { Panel, Field, Confirm, input, btn } from "./ui";

const colones = (n: number) => "₡" + n.toLocaleString("es-CR");
const paid = (c: CampSignup) => c.payments + c.sales + c.class_help + c.fair + c.donations;
const owes = (c: CampSignup) => (c.paid_full ? 0 : Math.max(0, c.cost - paid(c)));

export default function CampamentoDB({ data }: { data: ClassData }) {
  const id = data.clase.id;
  const rows = data.students.flatMap((s) => {
    const c = data.camp.find((x) => x.student_id === s.id);
    return c ? [{ s, c }] : [];
  });
  const rest = data.students.filter((s) => !data.camp.some((c) => c.student_id === s.id));
  const columns = [{ id: null as number | null, name: "Sin asignar", color: "#64748b" }, ...data.teachers];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[["Inscritos", String(rows.length)], ["Pagados", String(rows.filter((r) => owes(r.c) === 0).length)], ["Faltante", colones(rows.filter((r) => r.c.confirmed).reduce((a, r) => a + owes(r.c), 0))]].map(([l, v]) => (
          <div key={l} className="bg-white rounded-xl shadow p-3">
            <p className="text-xs uppercase text-[#0f766e]">{l}</p>
            <p className="text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      <Panel title="➕ Agregar joven al campamento">
        <div className="space-y-4">
          <form action={campAddNew.bind(null, id)} className="grid sm:grid-cols-[1fr_auto_auto] gap-2 items-end">
            <Field label="Joven nuevo (nombre)"><input name="name" required className={input} /></Field>
            <Field label="Género"><select name="gender" required className={input}><option value="">—</option><option value="M">Hombre</option><option value="F">Mujer</option></select></Field>
            <button className={btn}>+ Agregar</button>
          </form>
          {rest.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 mb-2">O tocá uno de la clase ({rest.length} sin inscribir):</p>
              <div className="flex flex-wrap gap-2">
                {rest.map((s) => <button key={s.id} onClick={() => campAdd(id, s.id)} className="border rounded-lg px-3 py-1 text-sm cursor-pointer">+ {s.name}</button>)}
              </div>
            </div>
          )}
        </div>
      </Panel>

      <div className="grid md:grid-cols-2 gap-4">
        {columns.map((t) => {
          const list = rows.filter((r) => r.c.camp_teacher_id === t.id);
          return (
            <div key={t.id ?? 0} className="bg-white rounded-xl shadow overflow-hidden">
              <div className="px-4 py-3 text-white font-semibold flex justify-between" style={{ backgroundColor: t.color }}>
                <span>{t.name}</span><span className="text-sm">{list.length}</span>
              </div>
              <div className="p-3 space-y-2">
                {list.map(({ s, c }) => (
                  <details key={s.id} className="border rounded-lg px-3 py-2 text-sm">
                    <summary className="cursor-pointer flex justify-between gap-2">
                      <span>{s.name}{!c.confirmed && " (no va)"}</span>
                      <span className={owes(c) ? "text-slate-500" : "text-green-700 font-semibold"}>{owes(c) ? `debe ${colones(owes(c))}` : "Pagó ✓"}</span>
                    </summary>
                    <div className="mt-3 space-y-3">
                      <Panel title="✏️ Editar nombre y datos">
                        <Ficha key={JSON.stringify(s)} data={data} s={s} classes={[]} soloDatos done={() => {}} />
                      </Panel>
                      <Field label="Maestro de seguimiento en el campa">
                        <select value={c.camp_teacher_id ?? ""} onChange={(e) => campTeacher(id, s.id, Number(e.target.value) || null)} className={input}>
                          <option value="">Sin asignar</option>
                          {data.teachers.filter((x) => !s.gender || x.gender === s.gender).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                        </select>
                      </Field>
                      <form key={JSON.stringify(c)} action={campSave.bind(null, id, s.id)} className="grid grid-cols-2 gap-2">
                        {([["cost", "Costo"], ["payments", "Abonos"], ["sales", "Ventas igle"], ["class_help", "Ayuda clase"], ["fair", "Feria"], ["donations", "Donaciones"]] as const).map(([k, l]) => (
                          <Field key={k} label={l}><input type="number" min="0" name={k} defaultValue={c[k]} className={input} /></Field>
                        ))}
                        {([["confirmed", "Confirmado"], ["permit", "Permiso entregado"], ["paid_full", "Ya pagó todo"]] as const).map(([k, l]) => (
                          <label key={k} className="flex gap-2 items-center"><input type="checkbox" name={k} defaultChecked={c[k]} />{l}</label>
                        ))}
                        <Field label="Notas de pago"><input name="notes" defaultValue={c.notes ?? ""} className={input} /></Field>
                        <button className={btn}>Guardar</button>
                      </form>
                      <Confirm text={`¿Sacar a ${s.name} del campamento? Se borran sus pagos.`} onYes={() => campRemove(id, s.id)}>Sacar del campamento</Confirm>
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
