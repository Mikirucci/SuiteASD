// Gives every demo document a file, so the screenshots of the platform show the society in good standing.
// Run against the THROWAWAY database of the screenshot stack only (see scripts/README.md), never a real one.
import { PrismaClient } from "@prisma/client";

const url = process.env.DATABASE_URL;
if (!url?.includes("landing-shots")) {
  throw new Error("Refusing to run: DATABASE_URL must point at the throwaway landing-shots database");
}

const prisma = new PrismaClient({ datasources: { db: { url } } });
try {
  const { count } = await prisma.document.updateMany({
    where: { fileKey: null },
    data: { fileKey: "demo/documento.pdf", fileName: "documento.pdf", mimeType: "application/pdf", sizeBytes: 48_213 },
  });
  process.stdout.write(`Documents given a file: ${count}\n`);
} finally {
  await prisma.$disconnect();
}
