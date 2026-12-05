import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "quiet";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-ui px-6 text-base font-semibold leading-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-wine text-white hover:bg-plum",
  secondary: "border border-wine text-wine hover:bg-wine hover:text-white",
  quiet: "px-1 text-wine underline decoration-1 underline-offset-[0.25em] hover:decoration-2",
};

export function buttonClass(variant: Variant = "primary", className = "") {
  return `${base} ${variants[variant]} ${className}`.trim();
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

type ButtonLinkProps = { href: string; variant?: Variant; className?: string; children: ReactNode } & Omit<
  ComponentProps<"a">,
  "href"
>;

/** Internal routes use next/link; tel:, mailto: and external URLs use a plain anchor. */
export function ButtonLink({ href, variant = "primary", className = "", children, ...props }: ButtonLinkProps) {
  const cls = buttonClass(variant, className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...props}>
      {children}
    </a>
  );
}
