"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "@/lib/theme";

const inputCls =
  "h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    setSent(true);
    toast("Message received — we will get back to you soon. (UI only in Phase 1)");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <div className="max-w-2xl">
        <span className="font-bold uppercase tracking-widest text-primary">Contact</span>
        <h1 className="mt-2 text-3xl font-extrabold">We would love to hear from you</h1>
        <p className="mt-2 text-muted-foreground">
          Questions, feedback, or partnership ideas — send us a message.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {[
            { icon: MapPin, label: "Location", value: "Dhaka, Bangladesh" },
            { icon: Mail, label: "Email", value: "hello@kiilagbe.com" },
            { icon: Phone, label: "Phone", value: "+880 1XXX-XXXXXX" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl border bg-card p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
                <p className="font-semibold">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={submit} className="rounded-2xl border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Name</span>
              <input required name="name" placeholder="Your name" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Email</span>
              <input required type="email" name="email" placeholder="you@example.com" className={inputCls} />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-semibold">Subject</span>
            <input name="subject" placeholder="How can we help?" className={inputCls} />
          </label>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-semibold">Message</span>
            <textarea required name="message" rows={5} placeholder="Write your message…" className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" />
          </label>
          {sent && (
            <p className="mt-4 rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
              Thanks — your message has been noted. (Delivery isn&apos;t wired up yet in Phase 1.)
            </p>
          )}
          <button type="submit" className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 font-bold text-white hover:opacity-90">
            <Send className="size-4" /> Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
