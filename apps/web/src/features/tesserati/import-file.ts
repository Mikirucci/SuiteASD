import readXlsxFile, { type SheetData } from "read-excel-file/browser";
import { saveFile } from "@/lib/save-file";

type SheetRow = SheetData[number];

/** Every column the import understands; only the first three are required. The API also accepts other spellings. */
const TEMPLATE_HEADERS = [
  "Nome",
  "Cognome",
  "Codice fiscale",
  "Data di nascita",
  "Luogo di nascita",
  "Sesso",
  "Email",
  "Telefono",
  "Indirizzo",
  "Numero civico",
  "CAP",
  "Città",
  "Squadre",
  "Ruolo",
  "Taglia",
  "Stato",
  "Data tesseramento",
  "Note",
  "Scadenza visita medica",
];

/** The byte order mark and the semicolons make the file open in columns in an Italian Excel. */
export function downloadImportTemplate(): void {
  const blob = new Blob([`\uFEFF${TEMPLATE_HEADERS.join(";")}\r\n`], { type: "text/csv;charset=utf-8" });
  saveFile({ blob, filename: null }, "modello-tesserati.csv");
}

/**
 * The file as the CSV texts the API reads: one for a CSV file, one for each sheet of an Excel file,
 * because the members are not always on the first one.
 */
export async function readImportFile(file: File): Promise<string[]> {
  if (file.name.toLowerCase().endsWith(".xlsx")) {
    const sheets = await readXlsxFile(file);
    return sheets.map(({ data }) => data.map(csvLine).join("\n"));
  }
  return [decodeText(await file.arrayBuffer())];
}

/** Excel on Windows often saves CSV files as Windows-1252, where accented headers are not valid UTF-8. */
function decodeText(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function csvLine(row: SheetRow): string {
  return row.map(csvCell).join(";");
}

function csvCell(value: SheetRow[number]): string {
  if (value === null) return "";
  // A date cell has no time zone: the library gives it as midnight UTC.
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : String(value);
  return /[";,\t\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
