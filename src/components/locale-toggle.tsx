import { setLocaleAction } from "@/server/actions/i18n";
import { getLocale, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const LANGS: Array<{ code: Locale; label: string; title: string }> = [
  { code: "en", label: "EN", title: "English" },
  { code: "sw", label: "SW", title: "Kiswahili" },
];

/** Cookie-based language switcher — pure server component, no client JS. */
export async function LocaleToggle({ className }: { className?: string }) {
  const current = await getLocale();

  return (
    <form action={setLocaleAction} className={cn("flex items-center gap-0.5", className)}>
      {LANGS.map((lang) => (
        <button
          key={lang.code}
          type="submit"
          name="locale"
          value={lang.code}
          title={lang.title}
          className={cn(
            "rounded-md px-1.5 py-0.5 text-[10.5px] font-bold transition",
            current === lang.code
              ? "bg-brand text-white"
              : "text-slate-400 hover:bg-canvas hover:text-ink",
          )}
        >
          {lang.label}
        </button>
      ))}
    </form>
  );
}
