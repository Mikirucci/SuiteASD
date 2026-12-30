import { CalendarCheck, Trophy, Truck, Users, Wallet, Zap, type LucideIcon } from "lucide-react";
import type { TopicIcon as TopicIconName } from "@/content/features";
import { cn } from "@/lib/cn";

const ICONS: Record<TopicIconName, LucideIcon> = {
  users: Users,
  calendar: CalendarCheck,
  wallet: Wallet,
  trophy: Trophy,
  truck: Truck,
  zap: Zap,
};

/** The icon of a topic in its rounded tile: the same everywhere the topic appears (menu, home, features page). */
export function TopicIcon({ name, className }: { name: TopicIconName; className?: string }) {
  const Icon = ICONS[name];
  return (
    <span aria-hidden="true" className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-brand-700", className)}>
      <Icon className="size-5" />
    </span>
  );
}
