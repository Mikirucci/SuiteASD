import { describe, expect, it, vi } from "vitest";
import { readImportFile } from "./import-file";

const readXlsxFile = vi.hoisted(() => vi.fn());
vi.mock("read-excel-file/browser", () => ({ default: readXlsxFile }));

describe("readImportFile", () => {
  it("turns every sheet of an Excel file into CSV text", async () => {
    const members = [
      ["Nome", "Data di nascita", "Telefono", "Note"],
      ["Anna", new Date(Date.UTC(2011, 4, 4)), 3331234567, 'Detta "Nina"; capitano'],
      ["Luca", null, null, null],
    ];
    readXlsxFile.mockResolvedValue([
      { sheet: "Atleti", data: members },
      { sheet: "Note", data: [["a\tb"]] },
    ]);

    await expect(readImportFile(new File([""], "Atleti.XLSX"))).resolves.toEqual([
      'Nome;Data di nascita;Telefono;Note\nAnna;2011-05-04;3331234567;"Detta ""Nina""; capitano"\nLuca;;;',
      '"a\tb"',
    ]);
  });

  it("reads a CSV file saved as Windows-1252", async () => {
    const bytes = new Uint8Array([0x43, 0x69, 0x74, 0x74, 0xe0]);

    await expect(readImportFile(new File([bytes], "tesserati.csv"))).resolves.toEqual(["Città"]);
  });
});
