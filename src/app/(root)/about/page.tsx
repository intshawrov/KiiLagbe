import { BadgeCheck, Handshake, Leaf, ShieldCheck } from "lucide-react";

const VALUES = [
  { icon: ShieldCheck, title: "Trust first", desc: "Moderated listings and a community that looks out for each other." },
  { icon: Leaf, title: "Less waste", desc: "Every pre-owned purchase keeps a good product in use for longer." },
  { icon: Handshake, title: "Community powered", desc: "Neighbours helping neighbours buy and sell fairly." },
  { icon: BadgeCheck, title: "Fair deals", desc: "Transparent prices in BDT, with no hidden surprises." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="font-bold uppercase tracking-widest text-primary">About Kiilagbe</span>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Buy. Sell. Connect.</h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Kiilagbe.com is a community marketplace for pre-owned products. We help people give
          pre-loved items a new home — from phones and furniture to books and bicycles — near
          where they live, at prices that make sense.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border bg-card p-6 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
              <Icon className="size-6" />
            </span>
            <h2 className="mt-4 font-extrabold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-12 max-w-3xl rounded-2xl border bg-card p-8 text-center">
        <h2 className="text-xl font-extrabold">Our story is just beginning</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This is Phase 1 of Kiilagbe: the marketplace foundation. Accounts, seller tools,
          messaging, and secure payments will be added step by step — carefully, and with
          our community in mind.
        </p>
      </div>
    </div>
  );
}
