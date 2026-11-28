/**
 * SEO content for location landing pages (/rent/<town>).
 * Each entry gives the page unique copy so we don't publish thin, duplicated
 * pages — the thing Google penalises and tenants ignore.
 */

export type TownSeo = {
  slug: string;
  name: string;
  county: string;
  /** One-line hook used in the page header. */
  tagline: string;
  /** 2–3 short paragraphs of genuinely useful local context. */
  paragraphs: string[];
  /** Typical rent bands (KES/mo) shown as a quick reference. */
  rentBands: Array<{ type: string; range: string }>;
  /** Distinctive landmarks/notes. */
  highlights: string[];
};

export const TOWN_SEO: TownSeo[] = [
  {
    slug: "ruiru",
    name: "Ruiru",
    county: "Kiambu County",
    tagline: "Affordable, fast-growing and 20 minutes from Thika Road.",
    paragraphs: [
      "Ruiru has become the default first stop for young professionals priced out of Nairobi's northern suburbs. Kamakis, Mugutha and the Eastern Bypass corridor offer new-build apartments at a fraction of Kasarani prices, with quick access to both Thika Road and the bypass.",
      "Water reliability varies by estate — borehole-backed compounds (Kamakis, Membley) command a premium; older plots near the town centre often run on scheduled supply, which is reflected in the rent.",
    ],
    rentBands: [
      { type: "Bedsitter", range: "KSh 5,500 – 9,000" },
      { type: "1 bedroom", range: "KSh 10,000 – 15,000" },
      { type: "2 bedroom", range: "KSh 18,000 – 28,000" },
      { type: "3 bedroom", range: "KSh 28,000 – 45,000" },
    ],
    highlights: ["Kamakis shopping centre", "Eastern Bypass access", "Membley & Mugutha estates", "Kiambu Road / Thika Road junction"],
  },
  {
    slug: "juja",
    name: "Juja",
    county: "Kiambu County",
    tagline: "Student-friendly rentals around JKUAT and the highway.",
    paragraphs: [
      "Juja's rental market revolves around JKUAT and the Thika Superhighway. Near the campus gates you'll find bedsitters and shared apartments priced for students; a few kilometres out towards Juja Farm and Gate, the market shifts to family-friendly two- and three-bedroom units.",
      "Demand peaks before the academic calendar each semester, so listings move quickly in July–September and January. Landlords who respond fast fill units first.",
    ],
    rentBands: [
      { type: "Bedsitter", range: "KSh 5,000 – 8,500" },
      { type: "1 bedroom", range: "KSh 9,000 – 14,000" },
      { type: "2 bedroom", range: "KSh 15,000 – 24,000" },
      { type: "3 bedroom", range: "KSh 25,000 – 40,000" },
    ],
    highlights: ["JKUAT main campus", "Juja Gate", "Thika Superhighway", "Juja City Mall"],
  },
  {
    slug: "thika",
    name: "Thika",
    county: "Kiambu County",
    tagline: "Space and value an hour from Nairobi CBD.",
    paragraphs: [
      "Thika offers some of the best square-metre value in the Nairobi metro: three-bedroom maisonettes and standalone family homes at prices that buy a two-bedroom apartment in Nairobi. Section 9, Makongeni and the Kenyatta Highway corridor are the busiest rental areas.",
      "Commuting is the trade-off. The Thika Superhighway makes the run to Nairobi predictable outside rush hour, and many residents work locally in manufacturing, education and retail.",
    ],
    rentBands: [
      { type: "Bedsitter", range: "KSh 4,500 – 7,500" },
      { type: "1 bedroom", range: "KSh 8,000 – 12,000" },
      { type: "2 bedroom", range: "KSh 14,000 – 22,000" },
      { type: "Family house", range: "KSh 25,000 – 50,000" },
    ],
    highlights: ["Section 9", "Makongeni", "Thika Superhighway", "Chania River area"],
  },
  {
    slug: "kiambu",
    name: "Kiambu",
    county: "Kiambu County",
    tagline: "Cooler, quieter and close to Nairobi's western edge.",
    paragraphs: [
      "Kiambu town and its surrounding estates (Kirigiti, Kiamumbi, Kiambu Road) suit tenants who want a small-town pace with a workable commute into Westlands and Parklands. Newer gated developments on Kiambu Road attract families willing to pay for security and borehole water.",
      "The town centre itself is older and more affordable, with a strong local rental market for shop-and-residential mixed units.",
    ],
    rentBands: [
      { type: "Bedsitter", range: "KSh 5,000 – 8,000" },
      { type: "1 bedroom", range: "KSh 9,000 – 14,000" },
      { type: "2 bedroom", range: "KSh 15,000 – 24,000" },
      { type: "3+ bedroom", range: "KSh 28,000 – 55,000" },
    ],
    highlights: ["Kiambu Road corridor", "Kirigiti", "Kiamumbi", "Kiambu town centre"],
  },
  {
    slug: "nairobi",
    name: "Nairobi",
    county: "Nairobi County",
    tagline: "The full range — from bedsitters to executive apartments.",
    paragraphs: [
      "Nairobi's rental market is many markets in one: Kilimani and Lavington for furnished executive apartments, Kasarani and Embakasi for value, Westlands for walk-to-work professionals, and the CBD for commercial space. Prices swing more within Nairobi than between most Kenyan towns.",
      "Because demand is high and listings turn over fast, verifying availability before travelling matters most here — a house advertised on Monday can be taken by Wednesday.",
    ],
    rentBands: [
      { type: "Bedsitter", range: "KSh 7,000 – 15,000" },
      { type: "1 bedroom", range: "KSh 12,000 – 30,000" },
      { type: "2 bedroom", range: "KSh 25,000 – 70,000" },
      { type: "Furnished", range: "KSh 45,000 – 150,000+" },
    ],
    highlights: ["Kilimani", "Westlands", "Kasarani", "Embakasi", "CBD offices"],
  },
  {
    slug: "kahawa-sukari",
    name: "Kahawa Sukari",
    county: "Kiambu County",
    tagline: "Gated, family-friendly and on the Thika Road line.",
    paragraphs: [
      "Kahawa Sukari is one of the most established residential estates on Thika Road: quiet streets, mature trees, guarded compounds and a mix of maisonettes and family homes. It is a favourite for families and long-term tenants who value stability over new-build shine.",
      "Rent is higher than neighbouring Ruiru or Kahawa Wendani, but the estate's security and community amenities (schools, churches, shopping) justify it for many families.",
    ],
    rentBands: [
      { type: "1 bedroom", range: "KSh 12,000 – 18,000" },
      { type: "2 bedroom", range: "KSh 20,000 – 32,000" },
      { type: "3 bedroom", range: "KSh 30,000 – 50,000" },
      { type: "4 bedroom home", range: "KSh 45,000 – 80,000" },
    ],
    highlights: ["Kahawa Sukari Estate", "Thika Road", "Sukari shopping area", "Kahawa Wendani nearby"],
  },
  {
    slug: "kasarani",
    name: "Kasarani",
    county: "Nairobi County",
    tagline: "Solid value on the northern Nairobi edge.",
    paragraphs: [
      "Kasarani, Mwiki and Sunton form a dense, well-connected rental belt with something for every budget. The area is popular with students, security personnel and young families who want Nairobi access without Nairobi prices.",
      "Water and power reliability vary street by street; tenants should ask about borehole access and backup tanks before committing.",
    ],
    rentBands: [
      { type: "Bedsitter", range: "KSh 5,500 – 9,500" },
      { type: "1 bedroom", range: "KSh 9,000 – 14,000" },
      { type: "2 bedroom", range: "KSh 15,000 – 24,000" },
      { type: "3 bedroom", range: "KSh 25,000 – 40,000" },
    ],
    highlights: ["Mwiki", "Sunton", "Kasarani Stadium", "Thika Road access"],
  },
  {
    slug: "roysambu",
    name: "Roysambu",
    county: "Nairobi County",
    tagline: "Studios and apartments steps from the highway and TRM.",
    paragraphs: [
      "Roysambu is the most compact rental market on this list: studios and one-bedrooms within walking distance of Thika Road, TRM mall and the bypass. It suits young professionals and students who want city access without a car.",
      "Because the area is built up, parking is limited and many units are in mid-rise blocks — ask about water storage and security before paying.",
    ],
    rentBands: [
      { type: "Studio", range: "KSh 8,000 – 14,000" },
      { type: "1 bedroom", range: "KSh 10,000 – 16,000" },
      { type: "2 bedroom", range: "KSh 18,000 – 28,000" },
    ],
    highlights: ["TRM mall", "Thika Road", "Zimmerman nearby", "Kasarani access"],
  },
  {
    slug: "syokimau",
    name: "Syokimau",
    county: "Machakos County",
    tagline: "New apartments near the expressway and SGR terminus.",
    paragraphs: [
      "Syokimau has grown quickly around the Mombasa Road / Expressway corridor and the SGR Nairobi terminus. It offers newer apartment blocks at lower rents than Nairobi's eastern suburbs, with a commuting trade-off.",
      "The best-value units cluster near Gateway Mall and the Katani Road junction; water is borehole-dependent in most new developments.",
    ],
    rentBands: [
      { type: "Bedsitter", range: "KSh 6,000 – 10,000" },
      { type: "1 bedroom", range: "KSh 10,000 – 16,000" },
      { type: "2 bedroom", range: "KSh 16,000 – 26,000" },
      { type: "3 bedroom", range: "KSh 28,000 – 45,000" },
    ],
    highlights: ["Gateway Mall", "SGR terminus", "Mombasa Road", "Katani Road"],
  },
  {
    slug: "kitengela",
    name: "Kitengela",
    county: "Kajiado County",
    tagline: "Family houses and space south of Nairobi.",
    paragraphs: [
      "Kitengela attracts families and entrepreneurs who want land, parking and larger homes south of the city. Milimani, Chuna and the Namanga Road corridor are the busiest rental areas, with a growing stock of gated maisonettes.",
      "Traffic on Namanga Road is the main complaint — tenants who work in Nairobi's industrial area or CBD should test the commute at rush hour before signing.",
    ],
    rentBands: [
      { type: "Bedsitter", range: "KSh 5,000 – 8,500" },
      { type: "1 bedroom", range: "KSh 9,000 – 14,000" },
      { type: "2 bedroom", range: "KSh 15,000 – 25,000" },
      { type: "Family house", range: "KSh 28,000 – 55,000" },
    ],
    highlights: ["Milimani", "Chuna", "Namanga Road", "Kitengela town centre"],
  },
];

export function getTownSeo(slug: string): TownSeo | undefined {
  return TOWN_SEO.find((town) => town.slug === slug.toLowerCase());
}
