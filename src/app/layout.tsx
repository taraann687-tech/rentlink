import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegistration } from "@/components/service-worker-registration";
import { Analytics } from "@/components/analytics";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RentLink Kenya — Find a home. Connect directly. Rent with confidence.",
    template: "%s · RentLink Kenya",
  },
  description:
    "Discover available rental houses across Kenya and connect directly with landlords. Compare prices, explore locations, and arrange viewings without unnecessary middlemen.",
  keywords: [
    "rental houses Kenya",
    "houses for rent Nairobi",
    "bedsitters Ruiru",
    "apartments Juja",
    "rentals Thika",
    "RentLink Kenya",
  ],
  openGraph: {
    title: "RentLink Kenya",
    description:
      "Find a home. Connect directly. Rent with confidence. Kenya's direct landlord-to-tenant rental marketplace.",
    type: "website",
    locale: "en_KE",
    siteName: "RentLink Kenya",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#145C50",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-ink">
        {children}
        <ServiceWorkerRegistration />
        <Analytics />
      </body>
    </html>
  );
}
