import type { Metadata } from "next";
import { Geist_Mono, Poppins } from "next/font/google";
import "./globals.css";
import { ThemeProvider, Toaster } from "@/lib/theme";
import QueryProvider from "@/providers/QueryProvider";
import AssistantWidget from "@/components/assistant/AssistantWidget";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "KiiLagbe.com — Buy Better. Sell Smarter. Live Greener.", template: "%s | KiiLagbe.com" },
  description: "Discover affordable pre-owned products from trusted community sellers. Give quality items a second life with KiiLagbe.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${poppins.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <QueryProvider>
            {children}
            <AssistantWidget />
          </QueryProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
