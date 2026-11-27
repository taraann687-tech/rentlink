/**
 * Seed script — creates demo accounts, categories and a realistic set of
 * Kenyan rental listings. Run with: npm run db:seed
 *
 * Demo password for every seeded account: RentLink@2026
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD ?? "RentLink@2026";

const TOWNS: Record<string, { lat: number; lng: number }> = {
  Ruiru: { lat: -1.1466, lng: 36.9645 },
  Juja: { lat: -1.1018, lng: 37.0144 },
  Thika: { lat: -1.0333, lng: 37.0693 },
  Kiambu: { lat: -1.1714, lng: 36.8356 },
  Nairobi: { lat: -1.2921, lng: 36.8219 },
  "Kahawa Sukari": { lat: -1.1844, lng: 36.9286 },
  Kasarani: { lat: -1.2244, lng: 36.8968 },
  Roysambu: { lat: -1.2195, lng: 36.8862 },
  Syokimau: { lat: -1.3639, lng: 36.9439 },
  Kitengela: { lat: -1.4783, lng: 36.9546 },
};

const CATEGORIES = [
  ["BEDSITTER", "Bedsitter", "Single room with a kitchenette and private bathroom."],
  ["STUDIO", "Studio", "Open-plan unit combining living and sleeping space."],
  ["ONE_BEDROOM", "1 Bedroom", "One bedroom, separate lounge and kitchen."],
  ["TWO_BEDROOM", "2 Bedrooms", "Two bedrooms — ideal for small families or sharers."],
  ["THREE_BEDROOM", "3 Bedrooms", "Three bedrooms with generous living space."],
  ["FOUR_BEDROOM", "4 Bedrooms", "Large family homes and maisonettes."],
  ["FAMILY_HOUSE", "Family House", "Standalone family home with a compound."],
  ["COMMERCIAL", "Commercial Space", "Shops, offices and mixed-use premises."],
] as const;

type SeedProperty = {
  slug: string;
  landlord: string;
  title: string;
  description: string;
  rent: number;
  depositMonths: number;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  town: string;
  estate: string;
  address?: string;
  water?: string;
  electricity?: string;
  parking?: string;
  security?: string;
  amenities: string[];
  images: string[];
  status?: string;
  listingStatus?: string;
  featured?: boolean;
  showExactLocation?: boolean;
  availableFrom?: string;
  rejectionReason?: string;
};

const PROPERTIES: SeedProperty[] = [
  {
    slug: "modern-2-bedroom-apartment-kamakis-ruiru",
    landlord: "landlord@rentlink.co.ke",
    title: "Modern 2-bedroom apartment in Kamakis, Ruiru",
    description:
      "A bright, newly finished two-bedroom apartment in a quiet gated block off the Eastern Bypass. Both bedrooms are en-suite with built-in wardrobes, and the open-plan lounge opens onto a balcony with views over the neighbourhood.\n\nThe compound has a borehole, backup water tank and 24-hour security. It is a seven-minute drive to Kamakis shopping centre and about fifteen minutes to Thika Road. Ideal for a young family or two working professionals sharing.",
    rent: 22000,
    depositMonths: 1,
    propertyType: "TWO_BEDROOM",
    bedrooms: 2,
    bathrooms: 2,
    town: "Ruiru",
    estate: "Kamakis",
    address: "Off Eastern Bypass, near Kamakis Shopping Centre",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "24-hour guard, electric fence and CCTV at the gate",
    amenities: ["Borehole water", "Prepaid electricity", "Parking", "Secure compound", "CCTV", "Balcony", "Built-in wardrobes", "Kitchen cabinets"],
    images: ["/samples/house-1.jpg", "/samples/interior-1.jpg", "/samples/interior-2.jpg", "/samples/house-7.jpg"],
    featured: true,
    showExactLocation: true,
    availableFrom: "2026-12-01",
  },
  {
    slug: "spacious-bedsitter-near-jkuat-juja",
    landlord: "landlord@rentlink.co.ke",
    title: "Spacious bedsitter near JKUAT, Juja",
    description:
      "A well-kept bedsitter a ten-minute walk from JKUAT main gate. The unit has a private entrance, tiled floors, a fitted kitchenette and its own bathroom with a hot shower.\n\nWater is available throughout the week from a borehole, and the compound is fenced with a manned gate. Suitable for a student or a young professional working in Juja.",
    rent: 8500,
    depositMonths: 1,
    propertyType: "BEDSITTER",
    bedrooms: 1,
    bathrooms: 1,
    town: "Juja",
    estate: "Juja Gate",
    water: "Available",
    electricity: "Available",
    parking: "Street parking",
    security: "Fenced compound with a manned gate",
    amenities: ["Borehole water", "Hot shower", "Prepaid electricity", "Tiled floors", "Kitchen cabinets"],
    images: ["/samples/house-2.jpg", "/samples/interior-3.jpg", "/samples/house-9.jpg"],
    showExactLocation: false,
  },
  {
    slug: "3-bedroom-maisonette-with-garden-kiambu",
    landlord: "grace@rentlink.co.ke",
    title: "3-bedroom maisonette with a private garden",
    description:
      "A solid family maisonette on a quiet cul-de-sac in Kiambu town. Three bedrooms upstairs — the master is en-suite — plus a family bathroom, a separate dining area and a large sitting room that opens to a mature garden.\n\nThe house has a servants' quarter, a double garage and a 10,000-litre water tank. It sits within walking distance of Kiambu Primary and a short drive to Kiambu Road for the commute into Nairobi.",
    rent: 55000,
    depositMonths: 2,
    propertyType: "THREE_BEDROOM",
    bedrooms: 3,
    bathrooms: 3,
    town: "Kiambu",
    estate: "Kiambu Town",
    address: "Off Kiambu Road, near Kiambu Primary School",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "Electric fence, alarm and a resident guard",
    amenities: ["Piped water", "Borehole water", "Solar backup", "Parking", "Secure compound", "Garden", "Servant quarters", "Built-in wardrobes"],
    images: ["/samples/house-3.jpg", "/samples/interior-1.jpg", "/samples/house-6.jpg", "/samples/interior-2.jpg"],
    featured: true,
    showExactLocation: true,
  },
  {
    slug: "affordable-1-bedroom-mwiki-kasarani",
    landlord: "peter@rentlink.co.ke",
    title: "Affordable 1-bedroom in Mwiki, Kasarani",
    description:
      "A clean one-bedroom unit in a five-storey block in Mwiki. The lounge is separate from the kitchen, and the bedroom has a wardrobe and space for a queen bed. Water is rationed on Mondays only; a storage tank covers the rest of the week.\n\nMatatu stage is a three-minute walk, and Mwiki Market is nearby. The building has a caretaker and a borehole.",
    rent: 13000,
    depositMonths: 1,
    propertyType: "ONE_BEDROOM",
    bedrooms: 1,
    bathrooms: 1,
    town: "Kasarani",
    estate: "Mwiki",
    water: "Scheduled",
    electricity: "Available",
    parking: "Street parking",
    security: "Caretaker on site, gated compound",
    amenities: ["Borehole water", "Prepaid electricity", "Kitchen cabinets", "Tiled floors"],
    images: ["/samples/house-4.jpg", "/samples/interior-3.jpg"],
    showExactLocation: false,
  },
  {
    slug: "executive-studio-roysambu",
    landlord: "grace@rentlink.co.ke",
    title: "Executive studio apartment in Roysambu",
    description:
      "A furnished studio in a modern block along Lumumba Drive. The unit comes with a bed, wardrobe, sofa, fridge and cooking appliances — move in with a suitcase.\n\nThe building has a lift, backup generator, CCTV and controlled access. TRM and Garden City are within a short drive, making this a convenient base for someone working in Nairobi.",
    rent: 18000,
    depositMonths: 1,
    propertyType: "STUDIO",
    bedrooms: 1,
    bathrooms: 1,
    town: "Roysambu",
    estate: "Lumumba Drive",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "Controlled access, CCTV and a guard",
    amenities: ["Furnished", "Fibre internet", "Lift", "CCTV", "Prepaid electricity", "Hot shower"],
    images: ["/samples/house-5.jpg", "/samples/interior-2.jpg", "/samples/interior-3.jpg"],
    status: "RENTED",
    showExactLocation: true,
  },
  {
    slug: "4-bedroom-family-home-kahawa-sukari",
    landlord: "amina@rentlink.co.ke",
    title: "4-bedroom family home in Kahawa Sukari",
    description:
      "A spacious four-bedroom home on a quiet street in Kahawa Sukari, set on an eighth of an acre. All bedrooms are en-suite, with a family room, a large kitchen with a pantry, and a detached DSQ.\n\nThe compound is walled with an electric fence and has a garden plus parking for three cars. Kahawa Sukari Shopping Centre and the school are within walking distance. Perfect for a family relocating to the area.",
    rent: 85000,
    depositMonths: 2,
    propertyType: "FOUR_BEDROOM",
    bedrooms: 4,
    bathrooms: 4,
    town: "Kahawa Sukari",
    estate: "Kahawa Sukari",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "Electric fence, CCTV and a day-and-night guard",
    amenities: ["Piped water", "Borehole water", "Parking", "Secure compound", "Garden", "Servant quarters", "Built-in wardrobes", "Fibre internet"],
    images: ["/samples/house-8.jpg", "/samples/interior-1.jpg", "/samples/house-3.jpg", "/samples/interior-2.jpg"],
    featured: true,
    showExactLocation: false,
  },
  {
    slug: "bedsitter-thika-town-section-9",
    landlord: "peter@rentlink.co.ke",
    title: "Bedsitter in Thika town, Section 9",
    description:
      "A budget-friendly bedsitter close to Thika town centre and the matatu terminus. The room has a private bathroom and a small kitchen area. Water is available daily from the county supply and a backup tank.\n\nThis is a practical option for a single occupant who wants to be close to work or college in Thika.",
    rent: 7000,
    depositMonths: 1,
    propertyType: "BEDSITTER",
    bedrooms: 1,
    bathrooms: 1,
    town: "Thika",
    estate: "Section 9",
    water: "Available",
    electricity: "Available",
    parking: "Not available",
    security: "Locked gate, caretaker on site",
    amenities: ["Piped water", "Prepaid electricity", "Tiled floors"],
    images: ["/samples/house-10.jpg", "/samples/interior-3.jpg"],
    showExactLocation: false,
  },
  {
    slug: "2-bedroom-apartment-syokimau-gateway",
    landlord: "amina@rentlink.co.ke",
    title: "2-bedroom apartment near Gateway Mall, Syokimau",
    description:
      "A modern two-bedroom apartment in a gated community a short drive from Gateway Mall and the Expressway. The unit features an open kitchen, a spacious lounge and a balcony.\n\nThe estate has a swimming pool, gym, borehole, generator backup and 24-hour security — ideal for a young family or professionals commuting to Nairobi.",
    rent: 25000,
    depositMonths: 1,
    propertyType: "TWO_BEDROOM",
    bedrooms: 2,
    bathrooms: 2,
    town: "Syokimau",
    estate: "Syokimau",
    address: "Off Mombasa Road, near Gateway Mall",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "24-hour security, CCTV and controlled access",
    amenities: ["Swimming pool", "Gym", "Lift", "Parking", "Borehole water", "CCTV", "Balcony", "Fibre internet"],
    images: ["/samples/house-11.jpg", "/samples/interior-1.jpg", "/samples/interior-2.jpg"],
    showExactLocation: true,
  },
  {
    slug: "3-bedroom-house-kitengela-milimani",
    landlord: "grace@rentlink.co.ke",
    title: "3-bedroom house in Kitengela, Milimani",
    description:
      "A three-bedroom house with a secure compound in Milimani, Kitengela. The house has a sitting room, dining area, kitchen with cabinets and two bathrooms.\n\nThere is parking for two cars, a water tank and a borehole. Easy access to Namanga Road and the Kitengela town centre.",
    rent: 30000,
    depositMonths: 2,
    propertyType: "THREE_BEDROOM",
    bedrooms: 3,
    bathrooms: 2,
    town: "Kitengela",
    estate: "Milimani",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "Walled compound with a guard",
    amenities: ["Borehole water", "Parking", "Secure compound", "Kitchen cabinets", "Built-in wardrobes"],
    images: ["/samples/house-12.jpg", "/samples/interior-3.jpg", "/samples/house-2.jpg"],
    status: "VIEWING_SCHEDULED",
    showExactLocation: false,
  },
  {
    slug: "commercial-shop-nairobi-cbd",
    landlord: "peter@rentlink.co.ke",
    title: "Commercial shop on Moi Avenue, Nairobi CBD",
    description:
      "A ground-floor retail space on Moi Avenue with excellent foot traffic. Approximately 30 square metres, with a glass frontage, a small store at the back and a washroom.\n\nSuitable for a phone shop, clothing boutique or agency office. Rent is exclusive of service charge. Viewing by appointment only.",
    rent: 45000,
    depositMonths: 3,
    propertyType: "COMMERCIAL",
    bedrooms: 0,
    bathrooms: 1,
    town: "Nairobi",
    estate: "CBD",
    address: "Moi Avenue, near Hilton Hotel",
    water: "Available",
    electricity: "Available",
    parking: "Not available",
    security: "Building security and CCTV",
    amenities: ["Prepaid electricity", "CCTV", "Wheelchair accessible"],
    images: ["/samples/house-7.jpg", "/samples/interior-3.jpg"],
    showExactLocation: true,
  },
  {
    slug: "2-bedroom-apartment-kilimani-nairobi",
    landlord: "grace@rentlink.co.ke",
    title: "Furnished 2-bedroom apartment in Kilimani",
    description:
      "A fully furnished two-bedroom apartment in a serviced block in Kilimani. Both bedrooms are en-suite, the kitchen is fully fitted, and the lounge opens onto a wide balcony.\n\nRent includes water and garbage collection. The building offers a pool, gym, lift and 24-hour security with ample parking.",
    rent: 65000,
    depositMonths: 2,
    propertyType: "TWO_BEDROOM",
    bedrooms: 2,
    bathrooms: 2,
    town: "Nairobi",
    estate: "Kilimani",
    address: "Off Argwings Kodhek Road",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "24-hour security, CCTV and controlled access",
    amenities: ["Furnished", "Swimming pool", "Gym", "Lift", "Parking", "CCTV", "Fibre internet", "Hot shower"],
    images: ["/samples/house-1.jpg", "/samples/interior-1.jpg", "/samples/interior-2.jpg", "/samples/house-6.jpg"],
    status: "RESERVED",
    showExactLocation: true,
  },
  {
    slug: "bedsitter-ruiru-mugutha",
    landlord: "landlord@rentlink.co.ke",
    title: "Bedsitter in Mugutha, Ruiru",
    description:
      "A neat bedsitter in Mugutha with a private bathroom and kitchenette. The compound is quiet, with a shared water tank and a caretaker. Matatus to Ruiru town pass every few minutes.\n\nGood option for a single working professional or student at nearby colleges.",
    rent: 6500,
    depositMonths: 1,
    propertyType: "BEDSITTER",
    bedrooms: 1,
    bathrooms: 1,
    town: "Ruiru",
    estate: "Mugutha",
    water: "Available",
    electricity: "Available",
    parking: "Not available",
    security: "Gated compound with a caretaker",
    amenities: ["Borehole water", "Prepaid electricity", "Tiled floors"],
    images: ["/samples/house-9.jpg", "/samples/interior-3.jpg"],
    showExactLocation: false,
  },
  {
    slug: "1-bedroom-juja-gate-maina",
    landlord: "peter@rentlink.co.ke",
    title: "1-bedroom apartment in Juja Gate",
    description:
      "A one-bedroom apartment in a new block near Juja Gate. Separate lounge and kitchen, tiled floors throughout and a balcony. Water is available daily and the building has a generator for common areas.\n\nAwaiting review — this listing is shown to the landlord and administrators only.",
    rent: 11000,
    depositMonths: 1,
    propertyType: "ONE_BEDROOM",
    bedrooms: 1,
    bathrooms: 1,
    town: "Juja",
    estate: "Juja Gate",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "Gated with a guard",
    amenities: ["Borehole water", "Parking", "Balcony"],
    images: ["/samples/house-4.jpg", "/samples/interior-2.jpg"],
    listingStatus: "PENDING",
    showExactLocation: false,
  },
  {
    slug: "family-house-thika-section-9",
    landlord: "amina@rentlink.co.ke",
    title: "Family house in Thika, Section 9",
    description:
      "A family house with three bedrooms, a large sitting room and a kitchen with a pantry. The compound is walled and has space for a kitchen garden and parking.\n\nWaiting for moderator approval — this listing is not yet public.",
    rent: 40000,
    depositMonths: 2,
    propertyType: "FAMILY_HOUSE",
    bedrooms: 3,
    bathrooms: 2,
    town: "Thika",
    estate: "Section 9",
    water: "Available",
    electricity: "Available",
    parking: "Available",
    security: "Walled compound with a gate",
    amenities: ["Piped water", "Parking", "Garden"],
    images: ["/samples/house-6.jpg", "/samples/interior-1.jpg"],
    listingStatus: "PENDING",
  },
  {
    slug: "studio-kasarani-sunton",
    landlord: "peter@rentlink.co.ke",
    title: "Studio in Kasarani, Sunton",
    description:
      "A small studio unit in Sunton. The listing was rejected because the photos did not match the property and the rent was inconsistent with the description.",
    rent: 9500,
    depositMonths: 1,
    propertyType: "STUDIO",
    bedrooms: 1,
    bathrooms: 1,
    town: "Kasarani",
    estate: "Sunton",
    water: "Available",
    electricity: "Available",
    parking: "Not available",
    security: "Caretaker",
    amenities: ["Prepaid electricity"],
    images: ["/samples/house-5.jpg"],
    listingStatus: "REJECTED",
    rejectionReason: "Photos do not match the property description. Please upload clear photos of the actual unit.",
  },
];

async function main() {
  console.log("Seeding RentLink Kenya…");

  const password = await bcrypt.hash(DEMO_PASSWORD, 10);

  // Categories -----------------------------------------------------------
  for (const [index, [slug, name, description]] of CATEGORIES.entries()) {
    await prisma.category.upsert({
      where: { slug },
      update: { name, description },
      create: { slug, name, description, sortOrder: index },
    });
  }

  // Users ---------------------------------------------------------------
  const admin = await prisma.user.upsert({
    where: { email: process.env.SEED_ADMIN_EMAIL ?? "admin@rentlink.co.ke" },
    update: { role: "ADMIN", status: "ACTIVE" },
    create: {
      email: process.env.SEED_ADMIN_EMAIL ?? "admin@rentlink.co.ke",
      name: "RentLink Admin",
      phone: "+254700000000",
      passwordHash: password,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  const tenant = await prisma.user.upsert({
    where: { email: "tenant@rentlink.co.ke" },
    update: {},
    create: {
      email: "tenant@rentlink.co.ke",
      name: "Brian Kimani",
      phone: "+254712345678",
      passwordHash: password,
      role: "TENANT",
      profile: {
        create: {
          bio: "Software developer relocating to Nairobi. Looking for a quiet two-bedroom within 30 minutes of town.",
          preferredTowns: JSON.stringify(["Ruiru", "Kahawa Sukari", "Kasarani"]),
          minBudget: 15000,
          maxBudget: 30000,
        },
      },
    },
  });

  const secondTenant = await prisma.user.upsert({
    where: { email: "wanjiru@rentlink.co.ke" },
    update: {},
    create: {
      email: "wanjiru@rentlink.co.ke",
      name: "Wanjiru Njeri",
      phone: "+254723456789",
      passwordHash: password,
      role: "TENANT",
      profile: { create: {} },
    },
  });

  const landlords: Record<string, { id: string; name: string }> = {};

  const landlordSeeds = [
    {
      email: "landlord@rentlink.co.ke",
      name: "James Mwangi",
      phone: "+254711223344",
      businessName: "Mwangi Homes",
      bio: "Landlord with residential units in Ruiru and Juja. I manage my own properties and usually respond within two hours.",
      verified: true,
      yearsExperience: 8,
    },
    {
      email: "grace@rentlink.co.ke",
      name: "Grace Wanjiku",
      phone: "+254722334455",
      businessName: "Wanjiku Property Care",
      bio: "Property manager for family-owned rentals in Kiambu, Nairobi and Kitengela. Viewings available on weekends too.",
      verified: true,
      yearsExperience: 5,
    },
    {
      email: "peter@rentlink.co.ke",
      name: "Peter Otieno",
      phone: "+254733445566",
      businessName: null,
      bio: "Small landlord in Kasarani and Thika.",
      verified: false,
      yearsExperience: 2,
    },
    {
      email: "amina@rentlink.co.ke",
      name: "Amina Hassan",
      phone: "+254744556677",
      businessName: "Hassan Homes",
      bio: "Managing well-maintained family homes in Syokimau, Kitengela and Kahawa Sukari.",
      verified: true,
      yearsExperience: 11,
    },
  ];

  for (const seed of landlordSeeds) {
    const user = await prisma.user.upsert({
      where: { email: seed.email },
      update: { name: seed.name },
      create: {
        email: seed.email,
        name: seed.name,
        phone: seed.phone,
        passwordHash: password,
        role: "LANDLORD",
        landlordProfile: {
          create: {
            businessName: seed.businessName,
            bio: seed.bio,
            whatsapp: seed.phone,
            verified: seed.verified,
            verifiedAt: seed.verified ? new Date("2026-01-15") : null,
            yearsExperience: seed.yearsExperience,
            responseTime: "Usually responds within 2 hours",
          },
        },
      },
    });
    landlords[seed.email] = { id: user.id, name: user.name };
  }

  // Properties ----------------------------------------------------------
  const createdProperties: Record<string, { id: string; landlordId: string; title: string }> = {};

  for (const item of PROPERTIES) {
    const centre = TOWNS[item.town] ?? TOWNS.Nairobi;
    const jitter = (Math.random() - 0.5) * 0.02;
    const landlord = landlords[item.landlord];

    const property = await prisma.property.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        rent: item.rent,
        status: item.status ?? "AVAILABLE",
        listingStatus: item.listingStatus ?? "APPROVED",
      },
      create: {
        slug: item.slug,
        landlordId: landlord.id,
        title: item.title,
        description: item.description,
        rent: item.rent,
        depositMonths: item.depositMonths,
        propertyType: item.propertyType,
        bedrooms: item.bedrooms,
        bathrooms: item.bathrooms,
        town: item.town,
        estate: item.estate,
        address: item.address ?? null,
        latitude: centre.lat + jitter,
        longitude: centre.lng + jitter,
        showExactLocation: item.showExactLocation ?? false,
        water: item.water ?? "Available",
        electricity: item.electricity ?? "Available",
        parking: item.parking ?? "Not available",
        security: item.security ?? null,
        contactName: landlord.name,
        contactPhone:
          landlordSeeds.find((l) => l.email === item.landlord)?.phone ?? "+254700000000",
        status: item.status ?? "AVAILABLE",
        listingStatus: item.listingStatus ?? "APPROVED",
        rejectionReason: item.rejectionReason ?? null,
        featured: item.featured ?? false,
        featuredUntil: item.featured ? new Date("2027-01-31") : null,
        availableFrom: item.availableFrom ? new Date(item.availableFrom) : null,
        views: Math.floor(Math.random() * 240) + 12,
        images: {
          create: item.images.map((url, index) => ({
            url,
            alt: `${item.title} — photo ${index + 1}`,
            sortOrder: index,
          })),
        },
        amenities: { create: item.amenities.map((name) => ({ name })) },
      },
      select: { id: true, landlordId: true, title: true },
    });

    createdProperties[item.slug] = property;
  }

  // Favourites ----------------------------------------------------------
  const favouriteSlugs = [
    "modern-2-bedroom-apartment-kamakis-ruiru",
    "3-bedroom-maisonette-with-garden-kiambu",
    "4-bedroom-family-home-kahawa-sukari",
  ];
  for (const slug of favouriteSlugs) {
    const property = createdProperties[slug];
    if (!property) continue;
    await prisma.favorite.upsert({
      where: { userId_propertyId: { userId: tenant.id, propertyId: property.id } },
      update: {},
      create: { userId: tenant.id, propertyId: property.id },
    });
  }

  // Conversation + messages --------------------------------------------
  const conversationProperty = createdProperties["modern-2-bedroom-apartment-kamakis-ruiru"];
  if (conversationProperty) {
    const existingConversation = await prisma.conversation.findUnique({
      where: {
        tenantId_propertyId: { tenantId: tenant.id, propertyId: conversationProperty.id },
      },
      include: { messages: true },
    });

    if (!existingConversation) {
      const conversation = await prisma.conversation.create({
        data: {
          propertyId: conversationProperty.id,
          tenantId: tenant.id,
          landlordId: conversationProperty.landlordId,
          lastMessageAt: new Date(),
          messages: {
            create: [
              {
                senderId: tenant.id,
                body: "Hello James, I saw your two-bedroom in Kamakis. Is it still available for a December move-in?",
                createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26),
              },
              {
                senderId: conversationProperty.landlordId,
                body: "Hi Brian, yes it is available from 1 December. The rent is KSh 22,000 with a one-month deposit. Would you like to view it this weekend?",
                createdAt: new Date(Date.now() - 1000 * 60 * 60 * 22),
                readAt: new Date(Date.now() - 1000 * 60 * 60 * 21),
              },
              {
                senderId: tenant.id,
                body: "That works. Saturday morning would be ideal — around 10am?",
                createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
              },
              {
                senderId: conversationProperty.landlordId,
                body: "Saturday 10am is fine. I will send the exact location on Friday evening.",
                createdAt: new Date(Date.now() - 1000 * 60 * 45),
              },
            ],
          },
        },
        include: { messages: true },
      });

      await prisma.notification.create({
        data: {
          userId: conversationProperty.landlordId,
          type: "MESSAGE",
          title: "New inquiry from Brian Kimani",
          body: conversationProperty.title,
          link: `/landlord/messages/${conversation.id}`,
        },
      });
    }
  }

  // Viewings ------------------------------------------------------------
  const viewingSeeds = [
    {
      slug: "modern-2-bedroom-apartment-kamakis-ruiru",
      tenant: tenant.id,
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      slot: "10:00 AM – 12:00 PM",
      status: "PENDING",
      message: "I would like to view on Saturday morning.",
    },
    {
      slug: "3-bedroom-maisonette-with-garden-kiambu",
      tenant: secondTenant.id,
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
      slot: "2:00 PM – 4:00 PM",
      status: "ACCEPTED",
      message: "Coming with my husband.",
    },
    {
      slug: "4-bedroom-family-home-kahawa-sukari",
      tenant: secondTenant.id,
      date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4),
      slot: "10:00 AM – 12:00 PM",
      status: "COMPLETED",
      message: "Thank you for the tour.",
    },
  ];

  for (const seed of viewingSeeds) {
    const property = createdProperties[seed.slug];
    if (!property) continue;
    const existing = await prisma.viewing.findFirst({
      where: { propertyId: property.id, tenantId: seed.tenant },
    });
    if (existing) continue;
    await prisma.viewing.create({
      data: {
        propertyId: property.id,
        tenantId: seed.tenant,
        landlordId: property.landlordId,
        requestedDate: seed.date,
        timeSlot: seed.slot,
        message: seed.message,
        status: seed.status,
        respondedAt: seed.status === "PENDING" ? null : new Date(),
      },
    });
  }

  // Report --------------------------------------------------------------
  const reportProperty = createdProperties["strore-does-not-exist"] ?? createdProperties["studio-kasarani-sunton"];
  if (reportProperty) {
    const exists = await prisma.report.findFirst({
      where: { propertyId: reportProperty.id, reporterId: tenant.id },
    });
    if (!exists) {
      await prisma.report.create({
        data: {
          propertyId: reportProperty.id,
          reporterId: tenant.id,
          reason: "Wrong or misleading information",
          details:
            "The photos look like they were taken from a different listing and the rent does not match what I was told on the phone.",
        },
      });
    }
  }

  // Verification request -------------------------------------------------
  const peter = landlords["peter@rentlink.co.ke"];
  if (peter) {
    const exists = await prisma.verificationRequest.findFirst({
      where: { landlordId: peter.id, status: "PENDING" },
    });
    if (!exists) {
      await prisma.verificationRequest.create({
        data: {
          landlordId: peter.id,
          note: "Submitted national ID and a copy of the title deed for the Kasarani unit.",
          status: "PENDING",
        },
      });
    }
  }

  console.log("Seed complete.");
  console.log(`Admin:    ${admin.email} / ${DEMO_PASSWORD}`);
  console.log(`Tenant:   tenant@rentlink.co.ke / ${DEMO_PASSWORD}`);
  console.log(`Landlord: landlord@rentlink.co.ke / ${DEMO_PASSWORD}`);
  console.log(`Properties: ${await prisma.property.count()}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
