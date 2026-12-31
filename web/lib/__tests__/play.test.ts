import { describe, expect, it } from "vitest";
import { guestStardust, rankFor, rankProgress, solvedIn, thumb, type Rank } from "@/lib/play";

const ranks: Rank[] = [
  { key: "day-tripper", name: "Day Tripper", minStardust: 0, nextAt: 300, nextName: "Backpacker" },
  { key: "backpacker", name: "Backpacker", minStardust: 300, nextAt: 1000, nextName: "Cartographer" },
  { key: "cartographer", name: "Cartographer", minStardust: 1000, nextAt: null, nextName: null },
];

describe("ranks", () => {
  it("finds the highest rank reached", () => {
    expect(rankFor(0, ranks)?.key).toBe("day-tripper");
    expect(rankFor(299, ranks)?.key).toBe("day-tripper");
    expect(rankFor(300, ranks)?.key).toBe("backpacker");
    expect(rankFor(5000, ranks)?.key).toBe("cartographer");
    expect(rankFor(10, [])).toBeNull();
  });

  it("measures progress to the next rank between 0 and 1", () => {
    expect(rankProgress(650, ranks[1])).toBe(0.5);
    expect(rankProgress(100, ranks[1])).toBe(0);
    expect(rankProgress(5000, ranks[2])).toBe(1);
    expect(rankProgress(0, null)).toBe(1);
  });
});

describe("guest progress", () => {
  const guest = {
    solved: {
      a: { stardust: 100, cityId: "porto" },
      b: { stardust: 150, cityId: "porto" },
      c: { stardust: 200, cityId: "tangier" },
    },
  };

  it("adds up stardust earned in this browser", () => {
    expect(guestStardust(guest)).toBe(450);
    expect(guestStardust({ solved: {} })).toBe(0);
  });

  it("counts the larger of server and browser progress for a city", () => {
    expect(solvedIn("porto", 1, guest)).toBe(2);
    expect(solvedIn("porto", 5, guest)).toBe(5);
    expect(solvedIn("salzburg", 0, guest)).toBe(0);
  });
});

describe("thumb", () => {
  it("uses the small copy of a served photo for thumbnails", () => {
    expect(thumb("/play/photos/porto/ribeira.webp", 330)).toBe("/play/photos/porto/ribeira-330.webp");
    expect(thumb("/play/photos/porto/ribeira.webp", 960)).toBe("/play/photos/porto/ribeira.webp");
  });

  it("picks a standard Wikimedia thumbnail width", () => {
    const url = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/640px-X.jpg";
    expect(thumb(url, 500)).toBe(url.replace("640px", "500px"));
    expect(thumb(url, 1280)).toBe(url.replace("640px", "1280px"));
  });
});
