// Crea las tablas y carga los datos iniciales de Kairós. Se puede correr muchas veces: no duplica ni pisa nada.
import { readFileSync } from "node:fs";
import pg from "pg";

const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
// En Vercel, sin base o sin contraseña de directores se cancela la publicación: queda en línea la versión anterior.
if (process.env.VERCEL && (!raw || !process.env.DIRECTOR_PASSWORD)) {
  console.error("Falta la base de datos o DIRECTOR_PASSWORD: no se publica.");
  process.exit(1);
}
if (!raw) { console.log("Sin base de datos configurada: se omite la preparación."); process.exit(0); }
const url = new URL(raw);
const local = ["localhost", "127.0.0.1"].includes(url.hostname);
url.searchParams.delete("sslmode");
const db = new pg.Client({ connectionString: url.toString(), ssl: local ? false : { rejectUnauthorized: false } });
await db.connect();
const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

await db.query("begin");
await db.query("select pg_advisory_xact_lock(2027)");
await db.query(read("../db/schema.sql"));

const { rows } = await db.query("select 1 from teachers where class_id='kairos' limit 1");
if (!rows.length) {
  const teachers = [["Kevin", "M", "#14505c"], ["René", "M", "#0f766e"], ["Cristina", "F", "#3f8f5f"], ["Karol", "F", "#0e7490"]];
  const id = {};
  for (const [n, g, c] of teachers)
    id[n] = (await db.query("insert into teachers (class_id,name,gender,color) values ('kairos',$1,$2,$3) returning id", [n, g, c])).rows[0].id;
  // Reparto del campamento, tal como estaba en la pestaña Campamento
  const camp = {
    Kevin: ["Randy", "Jorge Jarquín", "Kerin Martínez"],
    René: ["Santiago Alfaro", "Fabio Matamorros", "Aaron Mayorquin"],
    Cristina: ["Hilary S", "Hilary M", "Julissa F", "Sefora G", "Nataly A", "Genesis S", "Sherly Rivera", "Mabel"],
    Karol: ["Angela T", "Luciana C", "Valeria Valverde", "Mia Villalobos", "Sara Chacón", "Lucía Montiel", "Raquel Fallas"],
  };
  for (const [t, names] of Object.entries(camp))
    for (const name of names) {
      const g = t === "Kevin" || t === "René" ? "M" : "F";
      const s = (await db.query("insert into students (class_id,name,gender) values ('kairos',$1,$2) returning id", [name, g])).rows[0].id;
      await db.query("insert into camp_signups (class_id,student_id,camp_teacher_id,name,gender) values ('kairos',$1,$2,$3,$4)", [s, id[t], name, g]);
    }
  for (const m of JSON.parse(read("../db/kairos-metas.json")))
    await db.query(
      "insert into goals (class_id,orden,title,s,a,r,owner,note,indicators) values ('kairos',$1,$2,$3,$4,$5,$6,$7,$8)",
      [m.orden, m.titulo, m.s, m.a, m.r, m.responsable, m.nota, JSON.stringify(m.ind ?? [])]);
  console.log("Datos de Kairós cargados.");
}
// Redacción SMART de las metas de Kairós: solo cambia las que siguen con el texto original; el avance no se toca.
for (const m of JSON.parse(read("../db/kairos-metas.json")))
  await db.query("update goals set s=$1, a=$2, owner=coalesce(nullif(owner,''),$3) where class_id='kairos' and s=$4",
    [m.s, m.a, m.responsable, m.antes]);
await db.query("commit");
await db.end();
