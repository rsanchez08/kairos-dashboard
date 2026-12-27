import { NextResponse } from "next/server";
import { getSheetValues } from "@/lib/sheets";

export async function GET() {
  const [asistencia, baseDatos, visitacion, distribucion] = await Promise.all([
    getSheetValues(process.env.SHEET_ASISTENCIA!, "A2:C200"),
    getSheetValues(process.env.SHEET_BASE_DATOS!, "Respuestas de formulario 1!A2:N200"),
    getSheetValues(process.env.SHEET_VISITACION!, "Respuestas de formulario 1!A2:G200"),
    getSheetValues(process.env.SHEET_DISTRIBUCION!, "A1:H100"),
  ]);

  // Parse asistencia
  const asistenciaData = asistencia
    .filter((r) => r[1])
    .map((r) => ({
      fecha: r[1] ?? "",
      asistentes: r[2]
        ? r[2].split(",").map((n: string) => n.trim()).filter(Boolean)
        : [],
    }));

  // Parse base de datos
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

  // Parse visitacion
  const visitas = visitacion
    .filter((r) => r[2])
    .map((r) => ({
      fecha: r[4] ?? "",
      maestro: r[1] ?? "",
      alumno: r[2] ?? "",
      periodo: r[3] ?? "",
      descripcion: r[5] ?? "",
      peticiones: r[6] ?? "",
    }));

  // Parse distribucion
  const liderMap: Record<string, string[]> = { Kevin: [], René: [], Cristina: [], Karol: [] };
  const youthList: { nombre: string; nivel: string }[] = [];

  for (let i = 1; i < distribucion.length; i++) {
    const row = distribucion[i];
    if (row[1]) liderMap["Kevin"].push(row[1]);
    if (row[2]) liderMap["René"].push(row[2]);
    if (row[3]) liderMap["Cristina"].push(row[3]);
    if (row[4]) liderMap["Karol"].push(row[4]);
    if (row[6]) youthList.push({ nombre: row[6], nivel: row[7] ?? "0" });
  }

  return NextResponse.json({ asistencia: asistenciaData, miembros, visitas, distribucion: liderMap, jovenes: youthList });
}
