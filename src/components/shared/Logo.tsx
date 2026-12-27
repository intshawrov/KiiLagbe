import Link from "next/link";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Kiilagbe.com home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo/logo.svg" alt="" className="size-10 rounded-xl" />
      <span className="leading-tight">
        <span className={`block text-xl font-extrabold tracking-tight ${light ? "text-white" : ""}`}>
          Kiilagbe<span className="text-primary">.com</span>
        </span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${light ? "text-white/60" : "text-muted-foreground"}`}>
          Buy. Sell. Connect.
        </span>
      </span>
    </Link>
  );
}
