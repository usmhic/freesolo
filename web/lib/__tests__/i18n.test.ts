import { describe, expect, it } from "vitest";
import { fill, isLang, isRtl, LANGS } from "@/lib/i18n/config";
import ar from "@/lib/i18n/dictionaries/ar";
import en from "@/lib/i18n/dictionaries/en";
import es from "@/lib/i18n/dictionaries/es";
import fr from "@/lib/i18n/dictionaries/fr";

/** Every key path of a dictionary, such as "play.title". */
function keys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

describe("languages", () => {
  it("recognises the four supported languages", () => {
    expect(LANGS).toEqual(["en", "fr", "es", "ar"]);
    expect(isLang("fr")).toBe(true);
    expect(isLang("de")).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });

  it("lays out Arabic right to left only", () => {
    expect(LANGS.filter((l) => isRtl(l))).toEqual(["ar"]);
  });

  it("fills placeholders and leaves unknown ones visible", () => {
    expect(fill("Solve {n} missions in {city}", { n: 3, city: "Porto" })).toBe("Solve 3 missions in Porto");
    expect(fill("Hello {name}", {})).toBe("Hello {name}");
  });
});

describe("dictionaries", () => {
  const english = keys(en).sort();
  // Texts that may leave a placeholder out on purpose: Arabic says "one player"
  // (لاعب واحد) and "one city" (مدينة واحدة) without the number.
  const allowedToDrop: Record<string, string[]> = { ar: ["ranking.player", "ranking.rowOne"] };

  it.each([
    ["fr", fr],
    ["es", es],
    ["ar", ar],
  ])("%s has exactly the English keys", (_, dict) => {
    expect(keys(dict).sort()).toEqual(english);
  });

  it.each([
    ["fr", fr],
    ["es", es],
    ["ar", ar],
  ])("%s keeps every placeholder of the English text", (lang, dict) => {
    const flat = (d: unknown, path: string) =>
      path.split(".").reduce<unknown>((v, k) => (v as Record<string, unknown>)?.[k], d);
    for (const path of english) {
      const source = flat(en, path);
      if (typeof source !== "string" || allowedToDrop[lang]?.includes(path)) continue;
      const wanted = (source.match(/\{\w+\}/g) ?? []).sort();
      const got = (String(flat(dict, path)).match(/\{\w+\}/g) ?? []).sort();
      expect(got, path).toEqual(wanted);
    }
  });
});
