"use client";

import { Download } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { BackLink, PageHeader } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { downloadImportTemplate } from "./import-file";

interface GuideColumn {
  name: string;
  also: string;
  content: string;
  required?: boolean;
}

/** The names listed here were each tried against the API: add one only after trying it. */
const COLUMNS: readonly GuideColumn[] = [
  { name: "Nome", also: "Nome atleta, First name", content: "Testo", required: true },
  { name: "Cognome", also: "Cognome atleta, Surname, Last name", content: "Testo", required: true },
  { name: "Codice fiscale", also: "CF, Cod. Fiscale, Fiscal code", content: "16 caratteri, una persona sola", required: true },
  { name: "Data di nascita", also: "Data nasc., Nato il, Birth date", content: "31/12/2012 o 2012-12-31" },
  { name: "Luogo di nascita", also: "Comune di nascita, Nato a", content: "Testo" },
  { name: "Sesso", also: "Genere", content: "M o F, Maschio o Femmina" },
  { name: "Email", also: "E-mail, Mail, Email address", content: "Un indirizzo valido" },
  { name: "Telefono", also: "Cellulare, Tel. cellulare", content: "Numero di telefono" },
  { name: "Indirizzo", also: "Via, Indirizzo di residenza", content: "Via o piazza" },
  { name: "Numero civico", also: "Civico, N. civico", content: "Si unisce all'indirizzo" },
  { name: "CAP", also: "Codice postale", content: "5 cifre" },
  { name: "Città", also: "Comune, Località, City", content: "Testo" },
  { name: "Squadre", also: "Squadra, Sq.", content: "Nomi di squadre già create, separati da «|»" },
  { name: "Ruolo", also: "Ruolo in campo", content: "Testo" },
  { name: "Taglia", also: "Taglia divisa, Taglia maglia", content: "Testo" },
  { name: "Stato", also: "Status", content: "Attivo o Non attivo" },
  { name: "Data tesseramento", also: "Data iscrizione, Iscritto dal", content: "Come la data di nascita" },
  { name: "Note", also: "Annotazioni", content: "Testo" },
  {
    name: "Scadenza visita medica",
    also: "Scadenza certificato, Scad. certificato",
    content: "Una data: nasce il certificato medico, senza file",
  },
];

const TABLE_COLUMNS: readonly DataTableColumn<GuideColumn>[] = [
  {
    key: "name",
    header: "Colonna del modello",
    cell: (column) => (
      <span className="font-medium text-fg">
        {column.name}
        {column.required ? <span className="text-fg-muted"> (obbligatoria)</span> : null}
      </span>
    ),
  },
  { key: "also", header: "Va bene anche", cell: (column) => column.also },
  { key: "content", header: "Cosa scriverci", cell: (column) => column.content },
];

interface ExampleRow {
  nome: string;
  cognome: string;
  cf: string;
  birth: string;
  team: string;
}

/** Invented people. */
const EXAMPLE: readonly ExampleRow[] = [
  { nome: "Anna", cognome: "Bianchi", cf: "BNCNNA12E44A944X", birth: "04/05/2012", team: "Under 16" },
  { nome: "Luca", cognome: "Verdi", cf: "VRDLCU08A15A944Z", birth: "15/01/2008", team: "Serie D|Under 16" },
];

const EXAMPLE_COLUMNS: readonly DataTableColumn<ExampleRow>[] = [
  { key: "nome", header: "Nome", cell: (row) => row.nome },
  { key: "cognome", header: "Cognome", cell: (row) => row.cognome },
  { key: "cf", header: "Codice fiscale", cell: (row) => row.cf },
  { key: "birth", header: "Data di nascita", cell: (row) => row.birth },
  { key: "team", header: "Squadre", cell: (row) => row.team },
];

const STEPS = [
  "Scarica il modello, oppure parti dal file che hai già (per esempio un'esportazione da un altro gestionale).",
  "Controlla che ci siano le colonne Nome, Cognome e Codice fiscale.",
  "Crea prima in SuiteASD le squadre che nomini nel file, con lo stesso nome.",
  "In «Tesserati» apri «Altre azioni», poi «Importa da file».",
  "Leggi il controllo: righe valide, errori, avvisi e colonne ignorate. Nulla è salvato finché non confermi.",
];

const ACCEPTED = [
  "File Excel .xlsx o CSV, separato da punto e virgola, virgola o tabulazione, anche salvato da Excel per Windows.",
  "Nomi di colonna in maiuscolo o minuscolo, con underscore, trattini, senza accenti o attaccati (dataDiNascita).",
  "Parole in ordine diverso (Nascita data) e piccoli errori di battitura nei nomi lunghi (Telefno).",
  "Colonne in qualsiasi ordine; quelle che non riconosciamo vengono ignorate e te le elenchiamo.",
  "Un titolo sopra le intestazioni, entro le prime 10 righe.",
  "Più fogli in Excel: leggiamo il primo che ha le tre colonne obbligatorie.",
];

const LIMITS = [
  "Massimo 1.000 righe per file.",
  "I vecchi file .xls vanno salvati di nuovo come .xlsx.",
  "Una colonna unica «Nominativo» non basta: nome e cognome devono essere separati.",
  "Genitori, matricola, numero di maglia e quote non si importano.",
  "Una colonna «Residenza» non viene letta: rinominala «Città» o «Indirizzo».",
  "Uno stato che non riconosciamo (per esempio una nazione) viene ignorato: il tesserato risulta attivo.",
  "Chi è già presente con lo stesso codice fiscale non viene aggiornato né duplicato: la riga è segnalata.",
  "Del codice fiscale controlliamo la forma, non che appartenga a quella persona: rileggilo.",
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <SectionHeading headingId={id} title={title} />
      {children}
    </section>
  );
}

function Points({ items }: { items: readonly string[] }) {
  return (
    <ul className="max-w-prose list-disc space-y-2 pl-5 text-sm text-fg">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** How to prepare a file of members, with the template and what the import accepts. */
export function ImportGuidePage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Guida all'importazione"
        description="Come preparare il file dei tesserati prima di importarlo."
        back={<BackLink href="/tesserati">Tutti i tesserati</BackLink>}
        actions={
          <Button leftIcon={<Download />} onClick={downloadImportTemplate}>
            Scarica il modello
          </Button>
        }
      />

      <Section id="guide-steps" title="Come si fa">
        <Card>
          <ol className="max-w-prose list-decimal space-y-2 pl-5 text-sm text-fg">
            {STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Card>
      </Section>

      <Section id="guide-example" title="Un file d'esempio">
        <DataTable label="Esempio di file" rows={EXAMPLE} columns={EXAMPLE_COLUMNS} getKey={(row) => row.cf} empty={null} scrollX />
      </Section>

      <Section id="guide-columns" title="Colonne riconosciute">
        <DataTable label="Colonne riconosciute" rows={COLUMNS} columns={TABLE_COLUMNS} getKey={(column) => column.name} empty={null} />
      </Section>

      <Section id="guide-accepted" title="Cosa puoi caricare">
        <Card>
          <Points items={ACCEPTED} />
        </Card>
      </Section>

      <Section id="guide-limits" title="Cosa non fa">
        <Card>
          <Points items={LIMITS} />
        </Card>
      </Section>
    </div>
  );
}
