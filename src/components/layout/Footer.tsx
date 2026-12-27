"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AtSign, Globe, Mail, MapPin, Phone, Share2 } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { toast } from "@/lib/theme";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    toast("Newsletter signup is coming soon — thanks for your interest!");
    setEmail("");
  };

  return (
    <footer className="bg-[#242424] text-[#FAF8F5]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-white/65">
            Your trusted community marketplace for buying and selling pre-owned products.
          </p>
          <div className="mt-5 flex gap-3">
            {[
              { icon: Globe, label: "Facebook" },
              { icon: AtSign, label: "Instagram" },
              { icon: Share2, label: "Twitter / X" },
            ].map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                onClick={(e) => e.preventDefault()}
                className="grid size-9 place-items-center rounded-full bg-white/10 transition hover:bg-primary"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Footer">
          <h3 className="font-bold">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li><Link href="/browse" className="hover:text-white">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/register" className="hover:text-white">Sell on Kiilagbe</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="font-bold">Contact</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li className="flex items-center gap-2"><MapPin className="size-4 shrink-0" /> Dhaka, Bangladesh</li>
            <li className="flex items-center gap-2"><Mail className="size-4 shrink-0" /> hello@kiilagbe.com</li>
            <li className="flex items-center gap-2"><Phone className="size-4 shrink-0" /> +880 1XXX-XXXXXX</li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold">Stay in the loop</h3>
          <p className="mt-4 text-sm text-white/65">Fresh listings and community news, occasionally. No spam.</p>
          <form onSubmit={subscribe} className="mt-3 flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              aria-label="Email for newsletter"
              className="h-10 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-3 text-sm outline-none placeholder:text-white/40 focus:border-primary"
            />
            <button type="submit" className="h-10 shrink-0 rounded-lg bg-primary px-4 text-sm font-bold hover:opacity-90">
              Subscribe
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/45">
        © {year ?? ""} Kiilagbe.com — Buy. Sell. Connect. All rights reserved.
      </div>
    </footer>
  );
}
