"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

function FacebookIcon({ className = "size-4" }: { className?: string }) { return (<svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.88h2.78l-.45 2.9h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z" /></svg>); }
function InstagramIcon({ className = "size-4" }: { className?: string }) { return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.25" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" /></svg>); }
import Logo from "@/components/shared/Logo";
import { toast } from "@/lib/theme";

function XLogo({ className = "size-4" }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z" /></svg>);
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [year, setYear] = useState<number | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- set once after mount to avoid prerender/hydration mismatch
  useEffect(() => { setYear(new Date().getFullYear()); }, []);
  const subscribe = (e: React.FormEvent) => { e.preventDefault(); toast("Thanks for subscribing to Bechedaw updates!"); setEmail(""); };
  return (
    <footer className="bg-[#14532D] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-white/65">A trusted community marketplace where people buy and sell pre-owned products — giving quality items a second life.</p>
          <div className="mt-5 flex gap-3">
            <a href="#" aria-label="Facebook" onClick={(e) => e.preventDefault()} className="grid size-9 place-items-center rounded-full bg-white/10 transition hover:bg-primary"><FacebookIcon /></a>
            <a href="#" aria-label="Instagram" onClick={(e) => e.preventDefault()} className="grid size-9 place-items-center rounded-full bg-white/10 transition hover:bg-primary"><InstagramIcon /></a>
            <a href="#" aria-label="X (Twitter)" onClick={(e) => e.preventDefault()} className="grid size-9 place-items-center rounded-full bg-white/10 transition hover:bg-primary"><XLogo /></a>
          </div>
        </div>
        <nav aria-label="Footer">
          <h3 className="font-bold">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li><Link href="/browse" className="hover:text-white">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Seller Pricing</Link></li>
            <li><Link href="/assistant" className="hover:text-white">Bechedaw Assistant</Link></li>
          </ul>
        </nav>
        <div>
          <h3 className="font-bold">Contact</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li className="flex items-center gap-2"><MapPin className="size-4 shrink-0" /> Dhaka, Bangladesh</li>
            <li className="flex items-center gap-2"><Mail className="size-4 shrink-0" /> hello@bechedaw.com</li>
            <li className="flex items-center gap-2"><Phone className="size-4 shrink-0" /> +880 1XXX-XXXXXX</li>
            <li><Link href="/about" className="hover:text-white">Terms & Privacy</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold">Stay in the loop</h3>
          <p className="mt-4 text-sm text-white/65">Fresh listings and community news, occasionally. No spam.</p>
          <form onSubmit={subscribe} className="mt-3 flex gap-2">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Email for newsletter" className="h-10 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-3 text-sm outline-none placeholder:text-white/40 focus:border-amber-400" />
            <button type="submit" className="h-10 shrink-0 rounded-lg bg-amber-500 px-4 text-sm font-bold text-[#14532D] hover:bg-amber-400">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/45">© {year ?? ""} Bechedaw.com — Buy Better. Sell Smarter. Live Greener. All rights reserved.</div>
    </footer>
  );
}
