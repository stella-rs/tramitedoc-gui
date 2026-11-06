import { describe, expect, it } from "vitest";
import { currentNavLabel } from "./nav-items";

describe("currentNavLabel", () => {
  it("resolves the current page, including sub-paths", () => {
    expect(currentNavLabel("/", true)).toBe("Inicio");
    expect(currentNavLabel("/perfiles", true)).toBe("Perfiles de firma");
    expect(currentNavLabel("/perfiles/abc", true)).toBe("Perfiles de firma");
  });

  it("does not match a page by a shared prefix", () => {
    expect(currentNavLabel("/firmarx", true)).toBe("No encontrado");
  });

  it("hides admin pages when the build has no admin access", () => {
    expect(currentNavLabel("/sistemas", false)).toBe("No encontrado");
    expect(currentNavLabel("/firmar", false)).toBe("Firmar");
  });
});
