import { MoreHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";

export interface RowMenuProps {
  /** The record the actions are about: the menu is called "Altre azioni di <name>". */
  name: string;
  loading?: boolean;
  /** DropdownMenuItem elements. */
  children: ReactNode;
}

/** The actions of one record of a list, behind a single quiet button at the end of its row. */
export function RowMenu({ name, loading, children }: RowMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton className="relative -mr-2 shrink-0" aria-label={`Altre azioni di ${name}`} loading={loading} icon={<MoreHorizontal />} />
      </DropdownMenuTrigger>
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}
