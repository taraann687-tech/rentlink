import Link from "next/link";
import { Logo } from "@/components/logo";
import { FacebookIcon, InstagramIcon, XIcon } from "@/components/social-icons";
import { Mail, MapPin, Phone } from "lucide-react";
import { getLocale, translate } from "@/lib/i18n";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Find a house", href: "/properties" },
      { label: "Bedsitters", href: "/properties?type=BEDSITTER" },
      { label: "2 bedroom houses", href: "/properties?type=TWO_BEDROOM" },
      { label: "Houses in Ruiru", href: "/properties?town=Ruiru" },
      { label: "Houses in Nairobi", href: "/properties?town=Nairobi" },
    ],
  },
  {
    title: "For landlords",
    links: [
      { label: "List your property", href: "/register?role=LANDLORD" },
      { label: "Landlord dashboard", href: "/landlord" },
      { label: "Pricing & plans", href: "/landlord/plans" },
      { label: "Verification", href: "/about#verification" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About RentLink", href: "/about" },
      { label: "Rental guides", href: "/guides" },
      { label: "Contact us", href: "/contact" },
      { label: "Safety centre", href: "/about#safety" },
      { label: "Report a listing", href: "/contact?topic=report" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms & conditions", href: "/terms" },
      { label: "Cookie policy", href: "/privacy#cookies" },
      { label: "Data protection", href: "/privacy#your-rights" },
    ],
  },
];

export async function SiteFooter() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);

  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-6 text-slate-500">{t("footer.tagline")}</p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 text-brand" /> Nairobi, Kenya
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 text-brand" /> +254 700 000 000
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 text-brand" /> hello@rentlink.co.ke
              </li>
            </ul>
            <div className="mt-5 flex gap-2">
              {[FacebookIcon, InstagramIcon, XIcon].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="grid size-9 place-items-center rounded-lg border border-line text-slate-500 transition hover:border-brand/30 hover:bg-brand-50 hover:text-brand"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="font-display text-sm font-semibold text-ink">{column.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-500 transition hover:text-brand"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} RentLink Kenya. All rights reserved.</p>
          <p>
            Listing information is provided by landlords. Always view a property before paying.
          </p>
        </div>
      </div>
    </footer>
  );
}
