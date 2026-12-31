import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  className?: string;
  labelClassName?: string;
}

export function BrandLogo({ className = "", labelClassName = "" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex shrink-0 items-center gap-2 text-sm font-bold tracking-tight text-white transition-opacity hover:opacity-90 focus-visible:outline-none ${className}`}
    >
      <Image src="/icons/icon.svg" alt="" width={20} height={20} className="h-5 w-5 shrink-0" />
      <span className={labelClassName}>Slatex</span>
    </Link>
  );
}
