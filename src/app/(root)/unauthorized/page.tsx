import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
        <ShieldAlert className="size-7" />
      </span>
      <h1 className="mt-4 text-2xl font-extrabold">Access restricted</h1>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        You don&apos;t have permission to view this page yet. Accounts and roles arrive in a
        later phase — for now, feel free to browse the marketplace.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/login" className={buttonVariants({ className: "font-bold" })}>Go to Login</Link>
        <Link href="/browse" className={buttonVariants({ variant: "outline", className: "font-bold" })}>Browse Listings</Link>
      </div>
    </div>
  );
}
