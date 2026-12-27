import Link from "next/link";
import { XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
export default function PaymentCancelledPage() {
  return (<div className="mx-auto max-w-xl px-4 py-20 text-center"><XCircle className="mx-auto size-16 text-red-500" /><h1 className="mt-4 text-3xl font-extrabold">Payment cancelled</h1><p className="mt-2 text-muted-foreground">No charge was made. Your pending order (if created) stays unpaid in your dashboard and the listing remains available.</p><div className="mt-6 flex justify-center gap-3"><Link href="/dashboard/user?tab=orders" className={buttonVariants({ className: "font-bold" })}>My Orders</Link><Link href="/browse" className={buttonVariants({ variant: "outline", className: "font-bold" })}>Browse Listings</Link></div></div>);
}
