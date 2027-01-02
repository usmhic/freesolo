import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CITY_PHOTOS, cityPhotoFor } from "@/lib/stock-photos";

const cities = join(__dirname, "../../../api/src/main/resources/play/cities");
const json = (path: string) => JSON.parse(readFileSync(path, "utf8"));

describe("stock photos", () => {
  it("matches the game's own photos and credits", () => {
    for (const { city, photos } of CITY_PHOTOS) {
      const dir = join(cities, city);
      const expected = [
        json(join(dir, "city.json")).photo,
        ...readdirSync(join(dir, "missions")).sort().map((f) => json(join(dir, "missions", f)).photo).filter(Boolean),
      ];
      expect(photos).toEqual(expected.map(({ url, page, author, license }) => ({ url, page, author, license })));
    }
    // Every city with a photo of its own is listed; new cities without photos yet keep the gradient.
    const withPhotos = readdirSync(cities).filter((n) => !n.includes(".") && json(join(cities, n, "city.json")).photo);
    expect(CITY_PHOTOS.map((c) => c.city).sort()).toEqual(withPhotos.sort());
  });

  it("only uses photos that ship with the web app", () => {
    for (const { photos } of CITY_PHOTOS)
      for (const p of photos) expect(existsSync(join(__dirname, "../../public", p.url)), p.url).toBe(true);
  });

  it("picks a photo of the listing's own city, the same one every time", () => {
    const a = cityPhotoFor({ id: "abc", city: "Córdoba" });
    expect(a?.url).toMatch(/cordoba/);
    expect(cityPhotoFor({ id: "abc", city: "cordoba " })).toEqual(a);
    expect(cityPhotoFor({ id: "x", city: "Tanger" })?.url).toMatch(/tangier/);
  });

  it("never shows another city's photo", () => {
    expect(cityPhotoFor({ id: "abc", city: "Marrakech" })).toBeNull();
    expect(cityPhotoFor({ id: "abc", city: null })).toBeNull();
  });
});
