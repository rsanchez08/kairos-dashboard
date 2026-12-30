"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as auth from "@/lib/auth";
import { q } from "@/lib/db";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim() || null;
const num = (f: FormData, k: string) => { const v = str(f, k); return v === null ? null : Math.round(Number(v)) || 0; };
const bool = (f: FormData, k: string) => { const v = str(f, k); return v === null ? null : v === "si"; };
const need = (v: string | null, what: string) => { if (!v) throw new Error(`Falta ${what}`); return v; };

export async function loginAction(_: string | null, f: FormData) {
  const error = await auth.login(need(str(f, "account"), "la clase"), String(f.get("password") ?? ""));
  if (error) return error;
  redirect("/");
}
export async function logoutAction() {
  await auth.logout();
  redirect("/login");
}

export async function setClassPassword(_: string | null, f: FormData) {
  await auth.requireAdmin();
  const p = String(f.get("password") ?? "");
  if (p.length < 8) return "Mínimo 8 caracteres.";
  const id = need(str(f, "class_id"), "la clase");
  if (id === "director") {
    await q("insert into app_passwords (account,password_hash) values ('director',$1) on conflict (account) do update set password_hash=excluded.password_hash", [auth.hashPassword(p)]);
    await q("delete from sessions where class_id is null and not admin");
  } else {
    await q("update classes set password_hash=$2 where id=$1", [id, auth.hashPassword(p)]);
    await q("delete from sessions where class_id=$1", [id]);
  }
  return "Guardada.";
}

// Público (sin sesión): solo guarda en la bandeja de revisión, nunca lee ni cambia fichas.
export async function sendRegistration(_: { ok: boolean; msg: string } | null, f: FormData) {
  if (f.get("website")) return { ok: true, msg: "" }; // campo trampa para robots
  const t = (k: string, max = 120) => str(f, k)?.slice(0, max) ?? null;
  const date = (k: string) => { const v = str(f, k); return v && /^(19|20)\d\d-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v) ? v : null; };
  const pick = (k: string, ok: string[]) => { const v = str(f, k); return v && ok.includes(v) ? v : null; };
  const name = t("name"), classId = t("class_id", 30), phone = t("phone", 30), birth = date("birth_date");
  if (!name || name.split(/\s+/).length < 2) return { ok: false, msg: "Escriba su nombre y apellidos." };
  if (!classId || !(await q("select 1 from classes where id=$1", [classId])).length) return { ok: false, msg: "Escoja su clase." };
  if (!phone || !birth) return { ok: false, msg: "Faltan el teléfono o la fecha de nacimiento." };
  const [{ n }] = await q<{ n: number }>("select count(*)::int n from registrations where created_at > now() - interval '1 hour'");
  const [{ total }] = await q<{ total: number }>("select count(*)::int total from registrations");
  if (n >= 150 || total >= 800) return { ok: false, msg: "Hay demasiados envíos en este momento. Pruebe más tarde." };
  const si = (k: string) => { const v = pick(k, ["si", "no"]); return v === null ? null : v === "si"; };
  await q(
    `insert into registrations (class_id,name,gender,baptized,phone,address,birth_date,saved_date,baptism_date,serves,ministries,discipleship,discipled_by)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [classId, name, pick("gender", ["M", "F"]), si("baptized"), phone, t("address", 250), birth, t("saved_date", 60), t("baptism_date", 60),
      si("serves"), t("ministries", 250), pick("discipleship", ["Lo estoy llevando", "Ya lo llevé", "No"]), t("discipled_by")]);
  return { ok: true, msg: "" };
}

// Todo lo que sigue valida que quien llama tenga acceso a la clase.

export async function saveStudent(classId: string, f: FormData) {
  await auth.requireClass(classId);
  const id = num(f, "id");
  const vals = [
    need(str(f, "name"), "el nombre"), str(f, "gender"), num(f, "teacher_id"), num(f, "level"), bool(f, "baptized"),
    str(f, "phone"), str(f, "address"), str(f, "birth_date"), str(f, "saved_date"), str(f, "baptism_date"),
    bool(f, "serves"), str(f, "ministries"), str(f, "discipleship"), str(f, "discipled_by"),
  ];
  const cols = "name,gender,teacher_id,level,baptized,phone,address,birth_date,saved_date,baptism_date,serves,ministries,discipleship,discipled_by";
  await checkTeacher(classId, vals[2] as number | null);
  if (id) {
    const set = cols.split(",").map((c, i) => `${c}=$${i + 3}`).join(",");
    await q(`update students set ${set} where class_id=$1 and id=$2`, [classId, id, ...vals]);
  } else {
    await q(`insert into students (class_id,${cols}) values ($1,${vals.map((_, i) => `$${i + 2}`)})`, [classId, ...vals]);
  }
  refresh();
}

async function checkTeacher(classId: string, teacherId: number | null) {
  if (teacherId === null) return;
  const r = await q("select 1 from teachers where class_id=$1 and id=$2", [classId, teacherId]);
  if (!r.length) throw new Error("Ese maestro no es de esta clase");
}

export async function assignTeacher(classId: string, studentId: number, teacherId: number | null) {
  await auth.requireClass(classId);
  await checkTeacher(classId, teacherId);
  await q("update students set teacher_id=$3 where class_id=$1 and id=$2", [classId, studentId, teacherId]);
  refresh();
}

export async function removeStudent(classId: string, studentId: number) {
  await auth.requireClass(classId);
  await q("update students set active=false where class_id=$1 and id=$2", [classId, studentId]);
  refresh();
}

/** Solo directores: pasa un joven a otra clase. Se crea ficha nueva y el historial queda en la clase anterior. */
export async function moveStudent(classId: string, studentId: number, f: FormData) {
  await auth.requireDirector();
  const to = need(str(f, "to"), "la clase");
  if (to === classId) return;
  await q(
    `with old as (update students set active=false where class_id=$1 and id=$2 and active returning *)
     insert into students (class_id,name,gender,level,baptized,phone,address,birth_date,saved_date,baptism_date,serves,ministries,discipleship,discipled_by)
     select $3,name,gender,level,baptized,phone,address,birth_date,saved_date,baptism_date,serves,ministries,discipleship,discipled_by from old`,
    [classId, studentId, to]);
  refresh();
}

/** Pasa un envío del formulario a una ficha: actualiza la escogida (sin borrar datos con vacíos) o crea una nueva. */
export async function acceptRegistration(classId: string, regId: number, f: FormData) {
  await auth.requireClass(classId);
  const studentId = num(f, "student_id");
  const cols = ["name", "gender", "baptized", "phone", "address", "birth_date", "saved_date", "baptism_date", "serves", "ministries", "discipleship", "discipled_by"];
  if (studentId) {
    await q(
      `with r as (delete from registrations where class_id=$1 and id=$2
                    and exists (select 1 from students where class_id=$1 and id=$3 and active) returning *)
       update students s set ${cols.map((c) => `${c}=coalesce(r.${c}, s.${c})`).join(",")} from r where s.class_id=$1 and s.id=$3`,
      [classId, regId, studentId]);
  } else {
    await q(
      `with r as (delete from registrations where class_id=$1 and id=$2 returning *)
       insert into students (class_id,${cols}) select class_id,${cols} from r`,
      [classId, regId]);
  }
  refresh();
}
export async function discardRegistration(classId: string, regId: number) {
  await auth.requireClass(classId);
  await q("delete from registrations where class_id=$1 and id=$2", [classId, regId]);
  refresh();
}

export async function addTeacher(classId: string, f: FormData) {
  await auth.requireClass(classId);
  await q(
    `insert into teachers (class_id,name,gender,color) values ($1,$2,$3,$4)
     on conflict (class_id,name) do update set active=true, gender=excluded.gender, color=excluded.color`,
    [classId, need(str(f, "name"), "el nombre"), need(str(f, "gender"), "el género"), str(f, "color") ?? "#0F1C36"]);
  refresh();
}
export async function removeTeacher(classId: string, teacherId: number) {
  await auth.requireClass(classId);
  await q("update teachers set active=false where class_id=$1 and id=$2", [classId, teacherId]);
  await q("update students set teacher_id=null where class_id=$1 and teacher_id=$2", [classId, teacherId]);
  await q("update camp_signups set camp_teacher_id=null where class_id=$1 and camp_teacher_id=$2", [classId, teacherId]);
  refresh();
}

export async function saveAttendance(classId: string, f: FormData) {
  await auth.requireClass(classId);
  const day = need(str(f, "day"), "la fecha");
  const ids = f.getAll("present").map(Number);
  const [m] = await q<{ id: number }>(
    "insert into meetings (class_id,day) values ($1,$2) on conflict (class_id,day) do update set day=excluded.day returning id",
    [classId, day]);
  // los jóvenes que ya no están en la clase conservan su asistencia
  await q("delete from attendance where meeting_id=$2 and student_id in (select id from students where class_id=$1 and active)", [classId, m.id]);
  await q("insert into attendance (class_id,meeting_id,student_id) select $1,$2,unnest($3::int[]) on conflict do nothing", [classId, m.id, ids]);
  refresh();
}
export async function deleteMeeting(classId: string, meetingId: number) {
  await auth.requireClass(classId);
  await q("delete from meetings where class_id=$1 and id=$2", [classId, meetingId]);
  refresh();
}

export async function addVisit(classId: string, f: FormData) {
  await auth.requireClass(classId);
  const teacher = num(f, "teacher_id");
  await checkTeacher(classId, teacher);
  await q("insert into visits (class_id,student_id,teacher_id,day,period,description,prayer) values ($1,$2,$3,$4,$5,$6,$7)",
    [classId, num(f, "student_id"), teacher, need(str(f, "day"), "la fecha"), str(f, "period"), str(f, "description"), str(f, "prayer")]);
  refresh();
}
export async function deleteVisit(classId: string, id: number) {
  await auth.requireClass(classId);
  await q("delete from visits where class_id=$1 and id=$2", [classId, id]);
  refresh();
}

export async function campAdd(classId: string, studentId: number) {
  await auth.requireClass(classId);
  await q("insert into camp_signups (class_id,student_id) values ($1,$2) on conflict do nothing", [classId, studentId]);
  refresh();
}
/** Joven que todavía no está en la clase: crea su ficha y lo inscribe de una vez. */
export async function campAddNew(classId: string, f: FormData) {
  await auth.requireClass(classId);
  await q(
    `with s as (insert into students (class_id,name,gender) values ($1,$2,$3) returning class_id,id)
     insert into camp_signups (class_id,student_id) select class_id,id from s`,
    [classId, need(str(f, "name"), "el nombre"), str(f, "gender")]);
  refresh();
}
export async function campTeacher(classId: string, studentId: number, teacherId: number | null) {
  await auth.requireClass(classId);
  await checkTeacher(classId, teacherId);
  await q("update camp_signups set camp_teacher_id=$3 where class_id=$1 and student_id=$2", [classId, studentId, teacherId]);
  refresh();
}
export async function campSave(classId: string, studentId: number, f: FormData) {
  await auth.requireClass(classId);
  await q(
    `update camp_signups set confirmed=$3, permit=$4, paid_full=$5, cost=$6, payments=$7, sales=$8, class_help=$9, fair=$10, donations=$11, notes=$12
     where class_id=$1 and student_id=$2`,
    [classId, studentId, f.has("confirmed"), f.has("permit"), f.has("paid_full"),
      ...["cost", "payments", "sales", "class_help", "fair", "donations"].map((k) => num(f, k) ?? 0), str(f, "notes")]);
  refresh();
}
export async function campRemove(classId: string, studentId: number) {
  await auth.requireClass(classId);
  await q("delete from camp_signups where class_id=$1 and student_id=$2", [classId, studentId]);
  refresh();
}

export async function addEvent(classId: string, f: FormData) {
  const s = await auth.requireClass(classId);
  const all = s.director && f.has("all");
  await q("insert into events (class_id,title,day,at_time,place,description) values ($1,$2,$3,$4,$5,$6)",
    [all ? null : classId, need(str(f, "title"), "el título"), need(str(f, "day"), "la fecha"), str(f, "at_time"), str(f, "place"), str(f, "description")]);
  refresh();
}
export async function deleteEvent(classId: string, id: number) {
  const s = await auth.requireClass(classId);
  await q("delete from events where id=$1 and (class_id=$2 or (class_id is null and $3))", [id, classId, s.director]);
  refresh();
}

export async function addGoal(classId: string, f: FormData) {
  await auth.requireClass(classId);
  const ind = [{ n: need(str(f, "indicator"), "qué se va a contar"), meta: num(f, "meta") ?? 0, u: str(f, "unit") ?? "", fecha: str(f, "due") ?? "", q: [null, null, null, null] }];
  await q(
    `insert into goals (class_id,orden,title,s,a,r,owner,indicators)
     values ($1,(select coalesce(max(orden),0)+1 from goals where class_id=$1),$2,$3,$4,$5,$6,$7)`,
    [classId, need(str(f, "title"), "la meta"), str(f, "s"), str(f, "a"), str(f, "r"), str(f, "owner"), JSON.stringify(ind)]);
  refresh();
}
export async function saveProgress(classId: string, goalId: number, f: FormData) {
  await auth.requireClass(classId);
  const [g] = await q<{ indicators: { q: (number | null)[] }[] }>("select indicators from goals where class_id=$1 and id=$2", [classId, goalId]);
  if (!g) return;
  const ind = g.indicators.map((x, i) => ({
    ...x,
    q: [0, 1, 2, 3].map((t) => { const v = str(f, `q${i}_${t}`); return v === null ? null : Number(v); }),
  }));
  await q("update goals set indicators=$3, note=$4 where class_id=$1 and id=$2", [classId, goalId, JSON.stringify(ind), str(f, "note")]);
  refresh();
}
export async function deleteGoal(classId: string, goalId: number) {
  await auth.requireClass(classId);
  await q("delete from goals where class_id=$1 and id=$2", [classId, goalId]);
  refresh();
}
