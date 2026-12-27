"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { verifyCheckoutSession } from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
function SuccessContent() {
  const params = useSearchParams(); const orderId = params.get("orderId"); const sessionId = params.get("session_id"); const subscription = params.get("subscription");
  const [msg, setMsg] = useState(subscription ? "Premium subscription checkout complete — activation is confirmed by Stripe webhook." : "Verifying your payment with Stripe…");
  useEffect(() => {
    if (!orderId) return;
    verifyCheckoutSession(orderId, sessionId || undefined).then(() => setMsg("Payment verified. Your order is confirmed — the seller has been notified.")).catch(() => setMsg("Payment received — if the order still shows pending, the Stripe webhook will confirm it shortly."));
  }, [orderId, sessionId]);
  return (<div className="mx-auto max-w-xl px-4 py-20 text-center"><CheckCircle2 className="mx-auto size-16 text-primary" /><h1 className="mt-4 text-3xl font-extrabold">Payment successful</h1><p className="mt-2 text-muted-foreground">{msg}</p><div className="mt-6 flex justify-center gap-3"><Link href={subscription ? "/dashboard/seller?tab=subscription" : "/dashboard/user?tab=orders"} className={buttonVariants({ className: "font-bold" })}>View Orders</Link><Link href="/browse" className={buttonVariants({ variant: "outline", className: "font-bold" })}>Continue Browsing</Link></div></div>);
}
export default function PaymentSuccessPage() { return <Suspense fallback={<p className="py-20 text-center">Loading…</p>}><SuccessContent /></Suspense>; }
