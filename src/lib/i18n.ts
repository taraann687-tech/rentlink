import "server-only";

import { cookies } from "next/headers";

/**
 * Lightweight locale layer. English (default) and Kiswahili dictionaries for
 * key public-facing strings; the choice lives in the `rl_locale` cookie so
 * server components can read it without a round-trip.
 *
 * Swap `t()` calls for a full i18n library (next-intl) when the app grows —
 * the cookie contract stays the same.
 */
export type Locale = "en" | "sw";

export const LOCALE_COOKIE = "rl_locale";

const dict = {
  en: {
    "nav.findHouse": "Find a house",
    "nav.listProperty": "List your property",
    "nav.login": "Log in",
    "nav.signup": "Sign up",
    "nav.dashboard": "Dashboard",
    "hero.headline": "Find a home. Connect directly. Rent with confidence.",
    "hero.sub": "Discover available rental houses across Kenya and connect directly with landlords. Compare prices, explore locations, and arrange viewings without unnecessary middlemen.",
    "hero.cta.find": "Find a House",
    "hero.cta.list": "List Your Property",
    "search.placeholder": "Town or estate — e.g. Ruiru, Kamakis…",
    "safety.notice": "Always arrange a property viewing and verify the landlord before making any payment.",
    "footer.tagline": "Your next home is closer than you think. RentLink Kenya connects tenants directly with verified landlords across Kenya — no middlemen, no surprises.",
  },
  sw: {
    "nav.findHouse": "Tafuta nyumba",
    "nav.listProperty": "Tangaza nyumba yako",
    "nav.login": "Ingia",
    "nav.signup": "Jisajili",
    "nav.dashboard": "Dashibodi",
    "hero.headline": "Pata nyumba. Wasiliana moja kwa moja. Kodi kwa uhakika.",
    "hero.sub": "Gundua nyumba za kukodi kote nchini Kenya na uwasiliane moja kwa moja na wamiliki. Linganisha bei, chunguza maeneo, na upange ziara bila wapatanishi wasiofaa.",
    "hero.cta.find": "Tafuta Nyumba",
    "hero.cta.list": "Tangaza Nyumba",
    "search.placeholder": "Mji au eneo — mf. Ruiru, Kamakis…",
    "safety.notice": "Daima panga ziara ya nyumba na uthibitishe mmiliki kabla ya kulipa chochote.",
    "footer.tagline": "Nyumba yako inayofuata iko karibu zaidi ya unavyofikiri. RentLink Kenya inaunganisha wapangaji moja kwa moja na wamiliki waliohakikiwa nchini Kenya — bila wapatanishi, bila mshangao.",
  },
} as const;

export type TranslationKey = keyof (typeof dict)["en"];

export async function getLocale(): Promise<Locale> {
  try {
    const store = await cookies();
    const value = store.get(LOCALE_COOKIE)?.value;
    return value === "sw" ? "sw" : "en";
  } catch {
    return "en";
  }
}

export function translate(locale: Locale, key: TranslationKey): string {
  return dict[locale][key] ?? dict.en[key];
}
