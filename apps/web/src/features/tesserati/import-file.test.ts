import { describe, expect, it, vi } from "vitest";
import { readImportFile } from "./import-file";

const readSheet = vi.hoisted(() => vi.fn());
vi.mock("read-excel-file/browser", () => ({ readSheet }));

describe("readImportFile", () => {
  it("turns the first sheet of an Excel file into CSV text", async () => {
    readSheet.mockResolvedValue([
      ["Nome", "Data di nascita", "Telefono", "Note"],
      ["Anna", new Date(Date.UTC(2011, 4, 4)), 3331234567, 'Detta "Nina"; capitano'],
      ["Luca", null, null, null],
    ]);

    await expect(readImportFile(new File([""], "Atleti.XLSX"))).resolves.toBe(
      'Nome;Data di nascita;Telefono;Note\nAnna;2011-05-04;3331234567;"Detta ""Nina""; capitano"\nLuca;;;',
    );
  });

  it("reads a CSV file saved as Windows-1252", async () => {
    const bytes = new Uint8Array([0x43, 0x69, 0x74, 0x74, 0xe0]);

    await expect(readImportFile(new File([bytes], "tesserati.csv"))).resolves.toBe("Città");
  });
});
