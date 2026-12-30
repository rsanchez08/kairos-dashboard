import Link from "next/link";
import Image from "next/image";
import { requireDirector } from "@/lib/auth";
import { q } from "@/lib/db";
import { logoutAction } from "@/app/actions";
import PasswordForm from "@/components/PasswordForm";

export default async function Page() {
  const { admin } = await requireDirector();
  const rows = await q<{ id: string; name: string; ages: string; has: boolean; students: number; unassigned: number; last: number | null }>(
    `select c.id, c.name, c.ages, c.password_hash is not null has,
       (select count(*)::int from students s where s.class_id=c.id and s.active) students,
       (select count(*)::int from students s where s.class_id=c.id and s.active and s.teacher_id is null) unassigned,
       (select count(a.student_id)::int from meetings m left join attendance a on a.meeting_id=m.id
          where m.class_id=c.id group by m.id, m.day order by m.day desc limit 1) last
     from classes c order by c.orden`);
  const total = rows.reduce((a, c) => a + c.students, 0);
  const sinMaestro = rows.reduce((a, c) => a + c.unassigned, 0);
  return (
    <>
      <header className="text-white bg-gradient-to-br from-[#10434f] via-[#14606a] to-[#1b7f74]">
        <div className="max-w-5xl mx-auto px-4 pt-4 pb-14 flex items-center gap-3">
          <Image src="/logo-mano.png" alt="Jóvenes IBBA" width={44} height={44} />
          <div className="flex-1">
            <h1 className="text-lg font-bold leading-tight">{admin ? "Panel de Administrador" : "Panel de Directores"}</h1>
            <p className="text-xs text-sky-200">Ministerio Juvenil IBBA</p>
          </div>
          <form action={logoutAction}><button className="rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-medium cursor-pointer">Salir</button></form>
        </div>
      </header>
      <main className="max-w-5xl mx-auto w-full px-4 pb-8 -mt-10 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {[["Clases", rows.length], ["Jóvenes", total], ["Sin maestro", sinMaestro]].map(([l, v]) => (
            <div key={l} className="bg-white shadow p-3 text-center">
              <p className="text-2xl font-bold">{v}</p>
              <p className="text-xs text-slate-500">{l}</p>
            </div>
          ))}
        </div>
        {admin && (
          <div className="bg-white shadow p-4">
            <p className="font-semibold">Directores</p>
            <PasswordForm classId="director" has label="Cambiar contraseña de directores" />
          </div>
        )}
        <div className="grid md:grid-cols-2 gap-3">
          {rows.map((c) => (
            <div key={c.id} className="bg-white shadow p-4">
              <Link href={`/clase/${c.id}`} className="flex items-center justify-between gap-3 group">
                <div>
                  <p className="font-semibold group-hover:text-[#0f766e]">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.ages}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#e6f4f3] text-[#0f766e] text-xs font-semibold px-3 py-1.5">Ver clase →</span>
              </Link>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg bg-slate-100 px-2 py-1">{c.students} jóvenes</span>
                {c.unassigned > 0 && <span className="rounded-lg bg-amber-100 text-amber-900 px-2 py-1">{c.unassigned} sin maestro</span>}
                <span className="rounded-lg bg-slate-100 px-2 py-1">Última asistencia: {c.last ?? "—"}</span>
              </div>
              {admin && <PasswordForm classId={c.id} has={c.has} />}
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
