import Link from "next/link";
import { Leaf } from "lucide-react";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Bechedaw.com home">
      <span className="grid size-10 place-items-center rounded-xl bg-primary text-white shadow-sm">
        <Leaf className="size-5" />
      </span>
      <span className="leading-tight">
        <span className={`block text-xl font-extrabold tracking-tight ${light ? "text-white" : ""}`}>
          Bechedaw<span className="text-primary">.com</span>
        </span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${light ? "text-white/60" : "text-muted-foreground"}`}>
          Buy Better. Sell Smarter.
        </span>
      </span>
    </Link>
  );
}
