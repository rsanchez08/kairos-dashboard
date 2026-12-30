export type Teacher = { id: number; name: string; gender: "M" | "F"; color: string };
export type Student = {
  id: number; name: string; gender: "M" | "F" | null; teacher_id: number | null; level: number | null;
  baptized: boolean | null; phone: string | null; address: string | null; birth_date: string | null;
  saved_date: string | null; baptism_date: string | null; serves: boolean | null; ministries: string | null;
  discipleship: string | null; discipled_by: string | null;
};
export type Registration = Omit<Student, "teacher_id" | "level">;
export type Indicator = { n: string; meta: number; u: string; fecha: string; q: (number | null)[] };
export type CampSignup = {
  id: number; name: string; gender: "M" | "F" | null; camp_teacher_id: number | null; confirmed: boolean; permit: boolean; paid_full: boolean;
  cost: number; payments: number; sales: number; class_help: number; fair: number; donations: number; notes: string | null;
};
export type Cambios = {
  nuevos: { id: number; name: string; age: number; moved_on: string; from: string }[];
  proximos: { id: number; name: string; age: number; fecha: string; clase: string }[];
  yaLesToca: { id: number; name: string; age: number; clase: string }[];
  sinFecha: number;
};
export type ClassData = {
  cambios: Cambios;
  clase: { id: string; name: string; ages: string };
  teachers: Teacher[];
  students: Student[];
  registrations: Registration[];
  meetings: { id: number; day: string; present: number[]; names: string[] }[];
  visits: { id: number; day: string; period: string | null; description: string | null; prayer: string | null; student: string; teacher: string }[];
  camp: CampSignup[];
  events: { id: number; class_id: string | null; title: string; day: string; at_time: string | null; place: string | null; description: string | null }[];
  goals: { id: number; orden: number; title: string; s: string | null; a: string | null; r: string | null; owner: string | null; note: string | null; indicators: Indicator[] }[];
};
/** AAAA-MM-DD → D/M/AAAA (formato que usan las pestañas) */
export const dmy = (iso: string | null) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}/${m}/${y}`;
};
