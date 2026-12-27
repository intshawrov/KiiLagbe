"use client";
import Link from "next/link";
import { fmtDate, money } from "@/lib/api";
import type { Order } from "@/types";
import { Badge } from "@/components/ui/badge";

export const inputCls = "h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary";
export const selectCls = "h-10 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary";
export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <div className="rounded-2xl border bg-card p-5"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-extrabold">{value}</p>{hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}</div>;
}
export function OrderCard({ order, actions }: { order: Order; actions?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="flex flex-wrap items-start gap-3">
        {order.listingImage ? <Link href={`/listings/${order.listingId}`}><img src={order.listingImage} alt="" className="size-16 rounded-xl object-cover" /></Link> : <div className="size-16 rounded-xl bg-muted" />}
        <div className="min-w-0 flex-1">
          <Link href={`/listings/${order.listingId}`} className="font-bold hover:text-primary">{order.listingTitle || order.listingId}</Link>
          <p className="text-xs text-muted-foreground">Order {String(order._id).slice(-8)} · {fmtDate(order.createdAt)} · Seller: {order.sellerName || "—"}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant={order.status === "delivered" ? "default" : "secondary"}>{order.status}</Badge>
            <Badge variant={order.paymentStatus === "paid" ? "default" : "outline"}>Payment: {order.paymentStatus}</Badge>
            <span className="font-extrabold text-primary">{money(order.amount)}</span>
          </div>
          {order.shippingAddress && <p className="mt-1 text-xs text-muted-foreground">Ship to: {order.shippingAddress}</p>}
        </div>
        <Link href={`/dashboard/user?tab=orders`} className="text-xs font-bold text-primary hover:underline">Details in Orders</Link>
      </div>
      {actions && <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">{actions}</div>}
    </div>
  );
}
export function Loading({ text = "Loading…" }: { text?: string }) { return <div className="grid place-items-center py-16 text-muted-foreground">{text}</div>; }
export function ErrorBox({ message }: { message: string }) { return <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{message}</div>; }
