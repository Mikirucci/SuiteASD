import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-start gap-8 py-24">
      <SectionHeading
        as="h1"
        title="Questa pagina non esiste"
        highlight="non esiste"
        description="Il link potrebbe essere vecchio o scritto male. Da qui puoi tornare alla pagina iniziale."
      />
      <ButtonLink href="/" size="lg">
        Torna alla pagina iniziale
      </ButtonLink>
    </Container>
  );
}
