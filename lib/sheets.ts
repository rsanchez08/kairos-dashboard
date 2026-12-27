import { google } from "googleapis";

export function getAuth() {
  const sa = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT!);
  return new google.auth.GoogleAuth({
    credentials: sa,
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets.readonly",
      "https://www.googleapis.com/auth/calendar.readonly",
    ],
  });
}

export async function getSheetValues(spreadsheetId: string, range: string) {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: spreadsheetId.trim(), range });
  return res.data.values ?? [];
}

export type CellWithFormat = { value: string; noBautizado: boolean };

export async function getSheetWithFormatting(spreadsheetId: string, range: string): Promise<CellWithFormat[][]> {
  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });
  const res = await sheets.spreadsheets.get({
    spreadsheetId: spreadsheetId.trim(),
    ranges: [range],
    includeGridData: true,
  });

  const rowData = res.data.sheets?.[0]?.data?.[0]?.rowData ?? [];
  return rowData.map((row) =>
    (row.values ?? []).map((cell) => {
      const bg = cell.effectiveFormat?.backgroundColor ?? {};
      const r = bg.red ?? 1;
      const g = bg.green ?? 1;
      const b = bg.blue ?? 1;
      // Peach/amber color (1, 0.95, 0.8) = not baptized marker
      const noBautizado = r >= 0.98 && g >= 0.93 && g <= 0.97 && b >= 0.78 && b <= 0.82;
      return { value: cell.formattedValue ?? "", noBautizado };
    })
  );
}
