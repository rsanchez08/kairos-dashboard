import "server-only";
import { q } from "./db";
import type { ClassData } from "./types";
import { moverPorCumple, getCambios } from "./edades";

export async function getClassData(id: string): Promise<ClassData | null> {
  const [clase] = await q<ClassData["clase"]>("select id, name, ages from classes where id=$1", [id]);
  if (!clase) return null;
  await moverPorCumple();
  const [teachers, students, meetings, visits, camp, events, goals, registrations, cambios] = await Promise.all([
    q<ClassData["teachers"][number]>("select id, name, gender, color from teachers where class_id=$1 and active order by id", [id]),
    q<ClassData["students"][number]>(
      `select id, name, gender, teacher_id, level, baptized, phone, address, birth_date, saved_date, baptism_date,
              serves, ministries, discipleship, discipled_by
       from students where class_id=$1 and active order by name`, [id]),
    q<ClassData["meetings"][number]>(
      `select m.id, m.day, coalesce(array_agg(a.student_id) filter (where a.student_id is not null), '{}') present,
              coalesce(array_agg(s.name order by s.name) filter (where s.id is not null), '{}') names
       from meetings m left join attendance a on a.meeting_id=m.id left join students s on s.id=a.student_id
       where m.class_id=$1 group by m.id order by m.day`, [id]),
    q<ClassData["visits"][number]>(
      `select v.id, v.day, v.period, v.description, v.prayer, s.name student, coalesce(t.name,'—') teacher
       from visits v join students s on s.id=v.student_id left join teachers t on t.id=v.teacher_id
       where v.class_id=$1 order by v.day desc, v.id desc`, [id]),
    q<ClassData["camp"][number]>(
      `select * from camp_signups where class_id=$1 and active order by name`, [id]),
    q<ClassData["events"][number]>(
      `select id, class_id, title, day, to_char(at_time,'HH24:MI') at_time, place, description from events
       where (class_id=$1 or class_id is null) and day >= current_date - 62 order by day, at_time`, [id]),
    q<ClassData["goals"][number]>("select id, orden, title, s, a, r, owner, note, indicators from goals where class_id=$1 order by orden, id", [id]),
    q<ClassData["registrations"][number]>(
      `select id, name, gender, baptized, phone, address, birth_date, saved_date, baptism_date, serves, ministries, discipleship, discipled_by
       from registrations where class_id=$1 order by id`, [id]),
    getCambios(id),
  ]);
  return { clase, teachers, students, meetings, visits, camp, events, goals, registrations, cambios };
}
