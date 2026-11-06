import { describe, expect, it } from "vitest";
import { HOME_ITEM, NAV_SECTIONS, currentNavLabel } from "./nav-items";

describe("currentNavLabel", () => {
  it("resolves the current page, including sub-paths", () => {
    expect(currentNavLabel("/", true)).toBe("Inicio");
    expect(currentNavLabel("/profile", true)).toBe("Perfiles de firma");
    expect(currentNavLabel("/profile/abc", true)).toBe("Perfiles de firma");
  });

  it("does not match a page by a shared prefix", () => {
    expect(currentNavLabel("/signx", true)).toBe("No encontrado");
  });

  it("hides admin pages when the build has no admin access", () => {
    expect(currentNavLabel("/system", false)).toBe("No encontrado");
    expect(currentNavLabel("/sign", false)).toBe("Firmar");
  });
});

describe("NAV_SECTIONS", () => {
  it("keeps the home page out of the groups", () => {
    expect(NAV_SECTIONS.flatMap((s) => s.items)).not.toContainEqual(HOME_ITEM);
  });
});
