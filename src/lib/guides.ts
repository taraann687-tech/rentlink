/**
 * RentLink Kenya — rental guides (SEO content).
 * Static articles targeting the highest-intent Kenyan rental searches.
 */

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  description: string;
  updated: string; // ISO date
  readingMinutes: number;
  sections: GuideSection[];
};

export const GUIDES: Guide[] = [
  {
    slug: "how-to-rent-a-house-in-kenya-without-getting-scammed",
    title: "How to rent a house in Kenya without getting scammed",
    description:
      "The practical checklist Kenyan tenants use to avoid fake listings, deposit fraud and dishonest agents — before paying a single shilling.",
    updated: "2026-11-27",
    readingMinutes: 6,
    sections: [
      {
        heading: "Why rental scams happen",
        paragraphs: [
          "Most rental fraud in Kenya follows the same script: a listing that looks perfect, a landlord (or 'caretaker') who is conveniently out of town, a request for a deposit through M-Pesa before you have seen the house, then silence. Because a deposit is usually one month's rent, a single successful scam can cost a tenant KSh 15,000–50,000.",
          "The good news: almost every scam fails against the same simple checklist. The rules below are not theoretical — they are what Kenyan tenants who never lost money do differently.",
        ],
      },
      {
        heading: "1. View the property before any payment",
        bullets: [
          "Insist on a physical viewing with the person who claims to own or manage the house.",
          "Walk the compound. Ask a neighbour (not a friend of the landlord) who owns the unit.",
          "Never pay a 'viewing fee'. Legitimate viewings are free — RentLink landlords agree to this.",
          "If the landlord cannot meet you but sends a 'caretaker', confirm the caretaker's role with the landlord by phone in front of the caretaker.",
        ],
      },
      {
        heading: "2. Verify ownership before the deposit",
        paragraphs: [
          "Ask to see the title deed or a rate payment receipt, and match the name to the landlord's ID. For apartments, ask for the landlord's lease or management agreement. A genuine landlord will not hesitate — they know verification protects them too.",
          "If you are dealing with a management company, check that the company name appears on the building's signage or management office. Call the number listed on the building, not the one in the advert.",
        ],
      },
      {
        heading: "3. Pay through traceable channels",
        bullets: [
          "Pay by M-Pesa to the landlord's registered number — never to a stranger, 'agent' or friend of the landlord.",
          "Ask for a written receipt (SMS or paper) showing the amount, purpose and date.",
          "Never pay 'commitment fees' to hold a house you have not viewed.",
          "Avoid cash deposits when possible; if cash, sign a receipt in front of a witness.",
        ],
      },
      {
        heading: "4. Use a marketplace that moderates listings",
        paragraphs: [
          "RentLink reviews every new listing before it goes live, shows when each listing was last updated, and flags landlords whose accounts are verified. Verification is not a guarantee — always do your own checks — but it filters out the laziest scams.",
          "If a listing on RentLink feels wrong, use the report button. Every report is reviewed by our moderation team and repeat offenders are removed.",
        ],
      },
      {
        heading: "The 60-second scam check",
        bullets: [
          "Price far below market for the area? Treat it as suspicious until proven otherwise.",
          "Landlord unavailable to meet? Walk away.",
          "Pressure to pay today 'because others are interested'? Walk away.",
          "Asks for deposit via a different name or number? Walk away.",
          "Listing has no photos, or photos that appear in other adverts? Report it.",
        ],
      },
    ],
  },
  {
    slug: "average-rent-prices-in-ruiru-juja-thika-kiambu-2026",
    title: "Average rent prices in Ruiru, Juja, Thika and Kiambu (2026 guide)",
    description:
      "What tenants actually pay for bedsitters, 1-bedroom and 2-bedroom rentals along the Thika Road corridor and Kiambu in 2026.",
    updated: "2026-11-27",
    readingMinutes: 5,
    sections: [
      {
        heading: "The Thika Road corridor at a glance",
        paragraphs: [
          "Ruiru, Juja, Kahawa Sukari and Thika form the busiest rental belt in Kiambu County, powered by JKUAT, Thika Road traffic and the Eastern Bypass. Rent here is typically 30–50% lower than comparable Nairobi neighbourhoods, with larger units for the same money.",
          "Prices below are typical monthly rents for long-term unfurnished rentals in early 2026. Exact figures depend on finishing, water reliability and distance from the highway.",
        ],
      },
      {
        heading: "Typical monthly rents",
        bullets: [
          "Bedsitter in Ruiru / Juja: KSh 5,500 – 9,000",
          "Bedsitter in Thika town: KSh 4,500 – 7,500",
          "1-bedroom in Ruiru (Kamakis, Mugutha): KSh 10,000 – 15,000",
          "1-bedroom in Juja near JKUAT: KSh 9,000 – 14,000",
          "2-bedroom in Ruiru / Kahawa Sukari: KSh 18,000 – 28,000",
          "2-bedroom in Kiambu town: KSh 15,000 – 22,000",
          "3-bedroom maisonette in Kiambu / Juja: KSh 30,000 – 55,000",
          "Family house with compound in Thika: KSh 25,000 – 45,000",
        ],
      },
      {
        heading: "What affects the price most",
        bullets: [
          "Water: borehole + storage tank rentals command a premium; 'scheduled' water areas cost less.",
          "Security: gated compounds with CCTV justify KSh 2,000–5,000 more per month.",
          "Distance to the highway: every 5 minutes further from Thika Road usually drops rent 5–10%.",
          "Finishing: tiles, built-in wardrobes and prepaid electricity are now expected at mid-market.",
        ],
      },
      {
        heading: "Negotiating tips for 2026",
        paragraphs: [
          "Vacancy is high in newly built blocks around Kamakis, Mugutha and Juja Gate. Landlords there often accept one month less on a 12-month lease, or a rent freeze for the first six months. Ask — the worst answer is no.",
          "Always confirm what the rent includes (garbage, security, water) in writing. A KSh 20,000 house with KSh 1,500 in hidden monthly charges is really a KSh 21,500 house.",
        ],
      },
    ],
  },
  {
    slug: "landlord-guide-listing-your-house-online-in-kenya",
    title: "Landlord guide: listing your house online in Kenya (and filling it fast)",
    description:
      "How Kenyan landlords get genuine tenant inquiries without agents — photos, pricing, verification and responding fast.",
    updated: "2026-11-27",
    readingMinutes: 5,
    sections: [
      {
        heading: "Why listings fail",
        paragraphs: [
          "Most vacant houses do not fail because of location — they fail because the advert does not answer the three questions every tenant asks: what does it cost, where exactly is it, and can I trust the person behind it. Answer those three from the first screen and inquiries follow.",
        ],
      },
      {
        heading: "1. Photos decide everything",
        bullets: [
          "Shoot in daylight, wide angle, lights on. A phone camera is enough.",
          "Include: sitting room, each bedroom, bathroom, kitchen, exterior and compound.",
          "Remove clutter and personal items. Empty-ish rooms read as 'ready to move in'.",
          "Do not use photos of a different house — tenants will walk away at the viewing and your account gets reported.",
        ],
      },
      {
        heading: "2. Price honestly",
        paragraphs: [
          "Check what similar units in the same estate are asking, then price at or slightly below the average. A house priced 10% over market sits empty for weeks — that lost rent quickly exceeds the amount you hoped to gain. Offer a small move-in incentive (e.g. first month discounted) instead of overpricing.",
        ],
      },
      {
        heading: "3. Get verified",
        bullets: [
          "Upload your ID or title deed from Account settings — verification takes minutes.",
          "Verified landlords get the badge on every listing and can offer WhatsApp contact.",
          "Tenants compare two identical houses and pick the verified one. It is the cheapest conversion boost available.",
        ],
      },
      {
        heading: "4. Respond fast — the first responder rents the house",
        paragraphs: [
          "Tenants typically contact three or four landlords at once. On RentLink you get an email and an in-app notification the moment someone inquires. Replying within an hour roughly doubles the chance of booking a viewing; replying the next day often means the tenant already viewed elsewhere.",
          "Set a viewing date quickly and confirm it. Houses that are viewed within 48 hours of inquiry rent fastest.",
        ],
      },
      {
        heading: "5. Keep your listing current",
        bullets: [
          "Mark the house Rented the moment a tenancy starts — stale listings burn trust and get reported.",
          "Update availableFrom when the current tenant gives notice.",
          "Refresh photos after any renovation — a repaint deserves a re-shoot.",
        ],
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
