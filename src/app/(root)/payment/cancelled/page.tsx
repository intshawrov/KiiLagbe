"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
function CancelledContent() {
  const subscription = useSearchParams().get("subscription");
  return (<div className="mx-auto max-w-xl px-4 py-20 text-center"><XCircle className="mx-auto size-16 text-red-500" /><h1 className="mt-4 text-3xl font-extrabold">Payment cancelled</h1><p className="mt-2 text-muted-foreground">{subscription ? "Premium checkout was cancelled — no charge was made and your plan remains Free. You can try again anytime for ৳499/month." : "No charge was made. Your pending order (if created) stays unpaid in your dashboard and the listing remains available."}</p><div className="mt-6 flex justify-center gap-3">{subscription ? <Link href="/pricing" className={buttonVariants({ className: "font-bold" })}>View Plans</Link> : <Link href="/dashboard/user?tab=orders" className={buttonVariants({ className: "font-bold" })}>My Orders</Link>}<Link href="/browse" className={buttonVariants({ variant: "outline", className: "font-bold" })}>Continue Browsing</Link></div></div>);
}
export default function PaymentCancelledPage() { return <Suspense fallback={<p className="py-20 text-center">Loading…</p>}><CancelledContent /></Suspense>; }
