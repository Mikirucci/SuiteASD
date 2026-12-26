import { ArrowRight } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import { APP_LINKS, CTA_LABEL } from "@/content/site";
import { cn } from "@/lib/cn";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-styles";

export interface CtaLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** The one sign-up button: it leads to the registration of the SuiteASD web app. */
export function CtaLink({ variant = "primary", size = "lg", className, ...props }: CtaLinkProps) {
  return (
    <a href={APP_LINKS.signup} className={cn(buttonClasses({ variant, size }), "group", className)} {...props}>
      {CTA_LABEL}
      <ArrowRight aria-hidden="true" className="transition-transform duration-200 ease-soft group-hover:translate-x-1" />
    </a>
  );
}
