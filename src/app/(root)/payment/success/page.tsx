"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { verifyCheckoutSession, verifySubscriptionSession } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";
function SuccessContent() {
  const params = useSearchParams(); const orderId = params.get("orderId"); const sessionId = params.get("session_id"); const subscription = params.get("subscription");
  const { refetch } = useSession();
  const [msg, setMsg] = useState(subscription ? "Verifying your Premium subscription with Stripe…" : "Verifying your payment with Stripe…");
  const [pending, setPending] = useState(Boolean(subscription));
  useEffect(() => {
    if (subscription) {
      // Premium is activated only after the backend re-verifies the Stripe
      // session/subscription server-side — never from query params alone.
      if (!sessionId) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPending(false); setMsg("Subscription checkout complete — activation is confirmed by Stripe webhook. Premium will appear in your dashboard shortly."); return;
      }
      // Server-side verify + short bounded polling (webhook may land slightly
      // after the redirect). Premium is never set from the frontend alone.
      let cancelled = false;
      const attempt = (triesLeft: number) => {
        verifySubscriptionSession(sessionId)
          .then((r) => {
            if (cancelled) return;
            if (r.isPremium) { setPending(false); setMsg("Premium Seller activated! Your subscription is active and premium features are now available."); refetch?.(); }
            else if (triesLeft > 0) { setTimeout(() => !cancelled && attempt(triesLeft - 1), 2000); }
            else { setPending(false); setMsg(`Payment received — your subscription status is "${r.subscriptionStatus || "processing"}". Stripe webhook confirmation may take a moment; refresh the dashboard shortly.`); refetch?.(); }
          })
          .catch(() => {
            if (cancelled) return;
            if (triesLeft > 0) setTimeout(() => !cancelled && attempt(triesLeft - 1), 2000);
            else { setPending(false); setMsg("Payment received — premium activation is confirmed by the Stripe webhook and may take a moment to appear. Please check your seller dashboard shortly."); }
          });
      };
      attempt(5);
      return () => { cancelled = true; };
    }
    if (!orderId) return;
    verifyCheckoutSession(orderId, sessionId || undefined).then(() => setMsg("Payment verified. Your order is confirmed — the seller has been notified.")).catch(() => setMsg("Payment received — if the order still shows pending, the Stripe webhook will confirm it shortly."));
  }, [orderId, sessionId, subscription, refetch]);
  return (<div className="mx-auto max-w-xl px-4 py-20 text-center">{pending ? <Loader2 className="mx-auto size-16 animate-spin text-primary" /> : <CheckCircle2 className="mx-auto size-16 text-primary" />}<h1 className="mt-4 text-3xl font-extrabold">{subscription ? "Subscription checkout complete" : "Payment successful"}</h1><p className="mt-2 text-muted-foreground">{msg}</p><div className="mt-6 flex justify-center gap-3"><Link href={subscription ? "/dashboard/seller?tab=subscription" : "/dashboard/user?tab=orders"} className={buttonVariants({ className: "font-bold" })}>{subscription ? "View Subscription" : "View Orders"}</Link><Link href="/browse" className={buttonVariants({ variant: "outline", className: "font-bold" })}>Continue Browsing</Link></div></div>);
}
export default function PaymentSuccessPage() { return <Suspense fallback={<p className="py-20 text-center">Loading…</p>}><SuccessContent /></Suspense>; }
