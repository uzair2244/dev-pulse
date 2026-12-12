import Link from "next/link";
import AuthButton from "@/components/AuthButton";
import ThemeSwitcher, { ThemeCycleButton } from "@/components/ThemeSwitcher";

export interface PageHeaderLink {
  href: string;
  label: string;
}

export default function PageHeader({
  subtitle,
  links,
}: {
  subtitle: string;
  links: PageHeaderLink[];
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="md:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <Link
            href="/"
            className="font-display min-w-0 truncate text-[22px] font-black leading-none tracking-tight"
          >
            Dev Pulse
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeCycleButton />
            <AuthButton variant="mobile" />
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 px-4 pb-2.5">
          <p className="min-w-0 truncate text-xs text-steel">{subtitle}</p>
          {links.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="shrink-0 text-xs font-semibold text-ink"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-auto hidden w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 md:flex">
        <div className="min-w-0">
          <Link
            href="/"
            className="font-display text-[22px] font-black leading-none tracking-tight"
          >
            Dev Pulse
          </Link>
          <p className="mt-1 text-xs text-steel">{subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <ThemeSwitcher />
          {links.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="flex min-h-11 items-center border border-ink px-4 text-sm font-semibold"
            >
              {link.label}
            </Link>
          ))}
          <AuthButton variant="desktop" />
        </div>
      </div>
    </header>
  );
}
