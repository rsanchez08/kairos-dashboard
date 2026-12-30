import "server-only";
import ICAL from "ical.js";
import type { EventoCal } from "@/components/Calendario";

export type Google = { eventos: EventoCal[]; error: "sin-calendario" | "sin-acceso" | null };

/** Convierte el texto iCal en eventos entre `desde` y `hasta`, expandiendo los que se repiten. */
export function leerIcs(texto: string, desde: Date, hasta: Date): EventoCal[] {
  const root = new ICAL.Component(ICAL.parse(texto));
  for (const tz of root.getAllSubcomponents("vtimezone")) ICAL.TimezoneService.register(tz);
  const todos = root.getAllSubcomponents("vevent").map((c) => new ICAL.Event(c));
  const base = new Map(todos.filter((e) => !e.isRecurrenceException()).map((e) => [e.uid, e]));
  for (const e of todos) if (e.isRecurrenceException()) base.get(e.uid)?.relateException(e);

  const out: EventoCal[] = [];
  const agregar = (e: ICAL.Event, start: ICAL.Time, key: string) => {
    if (e.component.getFirstPropertyValue("status") === "CANCELLED") return;
    const d = start.toJSDate();
    if (d < desde || d > hasta) return;
    out.push({
      id: `g-${key}`, titulo: e.summary || "(sin título)",
      inicio: start.isDate ? start.toString() : d.toISOString(), fin: "", todoElDia: start.isDate,
      lugar: e.location ?? "", descripcion: (e.description ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""),
    });
  };
  for (const e of base.values()) {
    if (!e.isRecurring()) { agregar(e, e.startDate, e.uid); continue; }
    const it = e.iterator();
    // tope por si una regla muy vieja o sin fin genera demasiadas repeticiones
    for (let i = 0, t = it.next(); t && i < 5000 && t.toJSDate() <= hasta; i++, t = it.next()) {
      const o = e.getOccurrenceDetails(t);
      agregar(o.item, o.startDate, `${e.uid}-${t.toString()}`);
    }
  }
  return out;
}

// Calendario de eventos de la iglesia. Si se vuelve privado, poner su dirección secreta iCal en CALENDAR_ICS_URL.
const IGLESIA = "https://calendar.google.com/calendar/ical/1c3da4be9517fa794ccb0a307e651ad83e7613c6f67098c94af38d9322c1dad2%40group.calendar.google.com/public/basic.ics";

let cache: { at: number; url: string; texto: string } | null = null;

/** Calendario de Google de la iglesia, por su "dirección secreta en formato iCal". Solo lectura. */
export async function getGoogle(): Promise<Google> {
  const url = process.env.CALENDAR_ICS_URL?.trim() || IGLESIA;
  try {
    if (!cache || cache.url !== url || Date.now() - cache.at > 5 * 60_000) {
      const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`calendario respondió ${r.status}`);
      cache = { at: Date.now(), url, texto: await r.text() };
    }
    const desde = new Date(Date.now() - 62 * 864e5), hasta = new Date(Date.now() + 366 * 864e5);
    return { eventos: leerIcs(cache.texto, desde, hasta), error: null };
  } catch (e) {
    console.error("Calendario de Google:", e instanceof Error ? e.message : "error");
    return { eventos: [], error: "sin-acceso" };
  }
}
