import { getSheetValues, getSheetWithFormatting } from "@/lib/sheets";
import { getEventos } from "@/lib/calendar";
import Dashboard from "@/components/Dashboard";

export const revalidate = 300;

async function getData() {
  // Las hojas de Kairós pueden estar vacías o aún sin compartir: nunca romper el panel.
  const safe = async <T,>(p: Promise<T>, fallback: T): Promise<T> => {
    try { return await p; } catch { return fallback; }
  };
  const [asistencia, baseDatos, visitacion, distribucion, cal] = await Promise.all([
    safe(getSheetValues(process.env.SHEET_ASISTENCIA!, "A2:C200"), []),
    safe(getSheetValues(process.env.SHEET_BASE_DATOS!, "Respuestas de formulario 1!A2:N200"), []),
    safe(getSheetValues(process.env.SHEET_VISITACION!, "Respuestas de formulario 1!A2:K200"), []),
    safe(getSheetWithFormatting(process.env.SHEET_DISTRIBUCION!, "A1:H100"), []),
    getEventos(),
  ]);

  const asistenciaData = asistencia
    .filter((r) => r[1])
    .map((r) => ({
      fecha: r[1] ?? "",
      asistentes: r[2] ? r[2].split(",").map((n: string) => n.trim()).filter(Boolean) : [],
    }));

  const miembros = baseDatos
    .filter((r) => r[1])
    .map((r) => ({
      nombre: r[1] ?? "",
      telefono: r[2] ?? "",
      direccion: r[3] ?? "",
      nacimiento: r[4] ?? "",
      salvacion: r[5] ?? "",
      bautismo: r[6] ?? "",
      sirveministerio: r[7] ?? "",
      ministerios: r[8] ?? "",
      discipulado: r[12] ?? "",
      conQuienDiscipulado: r[13] ?? "",
    }));

  // Columns B/C/D = old form layout, H/I/J = new form layout (after questions were re-added)
  const visitas = visitacion
    .filter((r) => r[2] || r[7])
    .map((r) => ({
      fecha: r[4] ?? "",
      maestro: r[1] || r[9] || "",
      alumno: r[2] || r[7] || "",
      periodo: r[3] || r[8] || "",
      descripcion: r[5] ?? "",
      peticiones: r[6] ?? "",
    }));

  type JovenEntry = { nombre: string; noBautizado: boolean };
  const liderMap: Record<string, JovenEntry[]> = { Kevin: [], René: [], Cristina: [], Karol: [] };
  const youthList: { nombre: string; nivel: string; noBautizado: boolean }[] = [];

  // Row 2 has leader names in cols B-E but already has first youth in col G (Anderson Garita)
  // Youth list (col G): start at row 2. Leader groups (cols B-E): start at row 3.
  for (let i = 2; i < distribucion.length; i++) {
    const row = distribucion[i];
    if (i >= 3) {
      if (row[1]?.value) liderMap["Kevin"].push({ nombre: row[1].value, noBautizado: row[1].noBautizado });
      if (row[2]?.value) liderMap["René"].push({ nombre: row[2].value, noBautizado: row[2].noBautizado });
      if (row[3]?.value) liderMap["Cristina"].push({ nombre: row[3].value, noBautizado: row[3].noBautizado });
      if (row[4]?.value) liderMap["René"].push({ nombre: row[4].value, noBautizado: row[4].noBautizado });
    }
    if (row[6]?.value) youthList.push({ nombre: row[6].value, nivel: row[7]?.value ?? "0", noBautizado: row[6].noBautizado });
  }

  return { asistencia: asistenciaData, miembros, visitas, distribucion: liderMap, jovenes: youthList, eventos: cal.eventos, calendarioError: cal.error };
}

export default async function Page() {
  const data = await getData();
  return <Dashboard data={data} />;
}
