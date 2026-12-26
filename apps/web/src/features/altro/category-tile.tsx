import { Building2, Bus, Handshake, Landmark, PartyPopper, Receipt, Shirt, Wallet, Whistle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/** The categories the other sections book their costs under have the icon of that section. */
const USUAL_ICONS: Readonly<Record<string, LucideIcon>> = {
  palestre: Building2,
  divise: Shirt,
  trasferte: Bus,
  arbitri: Whistle,
  sponsor: Handshake,
  quote: Wallet,
  contributi: Landmark,
  "eventi e raccolte fondi": PartyPopper,
};

/** The mark at the start of a movement or of a category: the icon of the section it belongs to, a receipt for the others. */
export function CategoryTile({ category, className }: { category: string; className?: string }) {
  const Icon = USUAL_ICONS[category.trim().toLocaleLowerCase("it-IT")] ?? Receipt;
  return (
    <span aria-hidden="true" className={cn("flex size-10 shrink-0 items-center justify-center rounded-md bg-ink-100 text-ink-700", className)}>
      <Icon className="size-5" />
    </span>
  );
}
