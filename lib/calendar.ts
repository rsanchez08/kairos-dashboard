import { google } from "googleapis";
import { getAuth } from "./sheets";

export type EventoRaw = {
  id: string; titulo: string; inicio: string; fin: string;
  todoElDia: boolean; lugar: string; descripcion: string;
};

// Lee el Google Calendar general de Kairós (env CALENDAR_ID).
// El calendario debe estar compartido con la cuenta de servicio (ver "Compartir con personas específicas").
export async function getEventos(): Promise<{ eventos: EventoRaw[]; error: string | null }> {
  const calendarId = process.env.CALENDAR_ID?.trim();
  if (!calendarId) return { eventos: [], error: "sin-calendario" };
  try {
    const cal = google.calendar({ version: "v3", auth: getAuth() });
    const desde = new Date(); desde.setDate(desde.getDate() - 7);
    const hasta = new Date(); hasta.setFullYear(hasta.getFullYear() + 1);
    const res = await cal.events.list({
      calendarId,
      timeMin: desde.toISOString(),
      timeMax: hasta.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
      maxResults: 250,
    });
    const eventos = (res.data.items ?? []).map((e) => ({
      id: e.id ?? "",
      titulo: e.summary ?? "(sin título)",
      inicio: e.start?.dateTime ?? e.start?.date ?? "",
      fin: e.end?.dateTime ?? e.end?.date ?? "",
      todoElDia: !e.start?.dateTime,
      lugar: e.location ?? "",
      descripcion: e.description ?? "",
    }));
    return { eventos, error: null };
  } catch {
    return { eventos: [], error: "sin-acceso" };
  }
}
