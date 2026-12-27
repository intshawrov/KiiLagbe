import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HandCoins,
  Handshake,
  Search,
  ShieldCheck,
  Tag,
 PiggyBank,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="bg-[#242424] text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold">
            <span className="size-2 rounded-full bg-primary" />
            Community marketplace for pre-owned products
          </p>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Give Pre-Loved Products a <em className="font-light italic text-primary">New Home.</em>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">
            Buy and sell quality pre-owned items with people in your community — for less, with less waste.
          </p>

          <form action="/browse" method="get" className="mt-8 flex max-w-lg overflow-hidden rounded-full bg-white p-1.5 shadow-lg" role="search">
            <label className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                name="search"
                placeholder="Search phones, furniture, bikes…"
                aria-label="Search products"
                className="h-10 w-full bg-transparent pl-9 pr-2 text-sm text-[#242424] outline-none"
              />
            </label>
            <button type="submit" className="h-10 shrink-0 rounded-full bg-primary px-5 text-sm font-bold text-white hover:opacity-90">
              Search
            </button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/browse" className={buttonVariants({ size: "lg", className: "rounded-full px-7 font-bold" })}>
              Browse Listings <ArrowRight className="ml-1 size-4" />
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ size: "lg", variant: "outline", className: "rounded-full border-white/30 bg-transparent px-7 font-bold text-white hover:bg-white/10 hover:text-white" })}
            >
              <Tag className="mr-1 size-4" /> Start Selling
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg" aria-hidden>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Mobile Phones", emoji: "📱" },
              { label: "Furniture", emoji: "🛋️" },
              { label: "Electronics", emoji: "🎧" },
              { label: "Bicycles & more", emoji: "🚲" },
            ].map((c) => (
              <div key={c.label} className="flex h-36 flex-col items-center justify-center gap-2 rounded-3xl bg-white/10 text-center backdrop-blur">
                <span className="text-4xl">{c.emoji}</span>
                <span className="text-sm font-semibold text-white/85">{c.label}</span>
              </div>
            ))}
          </div>
          <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-bold shadow-lg">
            <Handshake className="size-4" /> Buy · Sell · Connect
          </div>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Users, title: "Create an account", desc: "Sign up free in under a minute to buy and sell in your community." },
  { icon: Search, title: "Browse or list products", desc: "Discover pre-owned finds near you, or post your own item for sale." },
  { icon: Handshake, title: "Connect with the community", desc: "Message sellers, ask questions, and agree on a fair deal." },
  { icon: HandCoins, title: "Complete your transaction", desc: "Meet, inspect your purchase, and hand over — simple and direct." },
];

export function HowItWorks() {
  return (
    <section className="border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-8">
        <h2 className="text-center text-2xl font-extrabold sm:text-3xl">How Kiilagbe works</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="rounded-2xl border bg-background p-6">
              <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-3 font-bold">
                <span className="mr-1 text-muted-foreground">{i + 1}.</span> {title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const WHY = [
  { icon: BadgeCheck, title: "Verified Sellers", desc: "Seller identity checks are rolling out. Look for verified badges as they appear." },
  { icon: ShieldCheck, title: "Moderated Listings", desc: "Listings are reviewed before they appear publicly, so you browse with confidence." },
  { icon: Users, title: "Community Trust", desc: "Reviews and ratings help buyers and sellers build a trusted local reputation." },
  { icon: PiggyBank, title: "Affordable Products", desc: "Pre-owned means lower prices for you — and a second life for great products." },
];

export function WhyChoose() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="font-bold uppercase tracking-widest text-primary">Why Kiilagbe</span>
        <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Marketplace with a conscience</h2>
        <p className="mt-3 text-muted-foreground">
          We make buying and selling pre-owned products simple, safe, and sustainable.
        </p>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {WHY.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border bg-card p-7 text-center transition hover:-translate-y-1 hover:shadow-lg">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
              <Icon className="size-6" />
            </span>
            <h3 className="mt-4 text-lg font-extrabold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section className="px-4 pb-16 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-3xl bg-[#242424] px-8 py-12 text-center text-white md:py-16">
        <p className="font-bold uppercase tracking-widest text-primary">Something good is waiting</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold md:text-5xl">
          Got something gathering dust? <span className="text-primary">Sell it today.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-md text-white/70">
          List your pre-owned item in minutes and connect with buyers in your community.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/register" className={buttonVariants({ size: "lg", className: "rounded-full px-8 font-bold" })}>
            Start Selling <ArrowRight className="ml-1 size-4" />
          </Link>
          <Link
            href="/browse"
            className={buttonVariants({ size: "lg", variant: "outline", className: "rounded-full border-white/30 bg-transparent px-8 font-bold text-white hover:bg-white/10 hover:text-white" })}
          >
            Browse Listings
          </Link>
        </div>
      </div>
    </section>
  );
}
