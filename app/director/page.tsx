import Link from "next/link";
import Image from "next/image";
import { requireDirector } from "@/lib/auth";
import { q } from "@/lib/db";
import { logoutAction } from "@/app/actions";
import PasswordForm from "@/components/PasswordForm";

export default async function Page() {
  await requireDirector();
  const rows = await q<{ id: string; name: string; ages: string; has: boolean; students: number; unassigned: number; last: number | null }>(
    `select c.id, c.name, c.ages, c.password_hash is not null has,
       (select count(*)::int from students s where s.class_id=c.id and s.active) students,
       (select count(*)::int from students s where s.class_id=c.id and s.active and s.teacher_id is null) unassigned,
       (select count(a.student_id)::int from meetings m left join attendance a on a.meeting_id=m.id
          where m.class_id=c.id group by m.id, m.day order by m.day desc limit 1) last
     from classes c order by c.orden`);
  return (
    <main className="max-w-3xl mx-auto w-full p-4 space-y-3">
      <div className="flex justify-between items-center">
        <Image src="/logo-mano.png" alt="Jóvenes IBBA" width={44} height={44} />
        <h1 className="flex-1 ml-2 text-xl font-bold">Directores · Todas las clases</h1>
        <form action={logoutAction}><button className="text-sm underline cursor-pointer">Salir</button></form>
      </div>
      {rows.map((c) => (
        <div key={c.id} className="bg-white rounded-xl shadow p-4">
          <Link href={`/clase/${c.id}`} className="font-semibold underline">{c.name}</Link>
          <p className="text-sm text-slate-500">
            {c.ages} · {c.students} jóvenes · {c.unassigned} sin maestro · última asistencia: {c.last ?? "—"}
          </p>
          <PasswordForm classId={c.id} has={c.has} />
        </div>
      ))}
    </main>
  );
}
