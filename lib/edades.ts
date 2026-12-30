import "server-only";
import { q } from "./db";
import type { Cambios } from "./types";

// Solo se pasan solos los cumpleaños que caen desde que existe esta función; a los anteriores se les pasa con un botón.
const DESDE = "2026-12-30";
const HOY = "(now() at time zone 'America/Costa_Rica')::date";
const COLS = "name,gender,level,baptized,phone,address,birth_date,saved_date,baptism_date,serves,ministries,discipleship,discipled_by";

// cada joven activo que ya pasó la edad de su clase, con la clase que le toca
const PASADOS = `
  select s.id, s.class_id de, t.id a, s.name, s.birth_date, c.max_age,
         (s.birth_date + make_interval(years => c.max_age + 1))::date cambio
  from students s join classes c on c.id=s.class_id
  join classes t on date_part('year', age(${HOY}, s.birth_date)) between t.min_age and t.max_age and t.min_age > c.max_age
  where s.active and s.birth_date is not null`;

// Crea la ficha en la clase nueva y deja la anterior inactiva (así se conserva su historial).
// Si en la clase nueva ya hay alguien con ese nombre no hace nada, para no duplicar.
const mover = (filtro: string) => `
  with p as (${PASADOS}),
  elegidos as (
    select p.* from p where ${filtro}
      and not exists (select 1 from students x where x.class_id=p.a and x.active and lower(x.name)=lower(p.name))
  ),
  viejos as (update students s set active=false from elegidos e where s.id=e.id and s.active returning s.*, e.a destino)
  insert into students (class_id,${COLS},moved_from,moved_on)
  select destino,${COLS},class_id,${HOY} from viejos`;

export const moverPorCumple = () => q(mover("p.cambio >= $1::date"), [DESDE]);
export const pasar = (classId: string, studentId: number) => q(mover("p.de=$1 and p.id=$2"), [classId, studentId]);

export async function getCambios(classId: string): Promise<Cambios> {
  const edad = `date_part('year', age(${HOY}, s.birth_date))::int`;
  const [nuevos, proximos, yaLesToca, [{ n }]] = await Promise.all([
    q<Cambios["nuevos"][number]>(
      `select s.id, s.name, ${edad} age, coalesce((s.birth_date + make_interval(years => ${edad}))::date, s.moved_on) moved_on, c.name "from"
       from students s join classes c on c.id=s.moved_from
       where s.class_id=$1 and s.active and not s.moved_seen order by s.moved_on desc, s.name`, [classId]),
    q<Cambios["proximos"][number]>(
      `select s.id, s.name, c.max_age + 1 age, (s.birth_date + make_interval(years => c.max_age + 1))::date fecha, t.name clase
       from students s join classes c on c.id=s.class_id join classes t on c.max_age + 1 between t.min_age and t.max_age
       where s.class_id=$1 and s.active and s.birth_date is not null
         and (s.birth_date + make_interval(years => c.max_age + 1))::date between ${HOY} + 1 and ${HOY} + 365
       order by fecha`, [classId]),
    q<Cambios["yaLesToca"][number]>(
      `with p as (${PASADOS}) select p.id, p.name, date_part('year', age(${HOY}, p.birth_date))::int age, t.name clase
       from p join classes t on t.id=p.a where p.de=$1 order by p.name`, [classId]),
    q<{ n: number }>("select count(*)::int n from students where class_id=$1 and active and birth_date is null", [classId]),
  ]);
  return { nuevos, proximos, yaLesToca, sinFecha: n };
}
