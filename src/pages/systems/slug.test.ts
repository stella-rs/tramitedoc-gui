import { describe, expect, it } from "vitest";
import { isSlug, systemPath } from "./slug";

describe("isSlug", () => {
  it("accepts 18 lowercase alphanumerics only", () => {
    expect(isSlug("7a9918f775ba1fc6af")).toBe(true);
    for (const bad of ["", "7a9918f775ba1fc6a", "7a9918f775ba1fc6afx", "7A9918F775BA1FC6AF", "4dbbc782-f107-4462-a77e-9189de4bd4d5"]) {
      expect(isSlug(bad)).toBe(false);
    }
  });
});

describe("systemPath", () => {
  it("uses the slug, never the UUID", () => {
    expect(systemPath({ slug: "7a9918f775ba1fc6af" })).toBe("/system/7a9918f775ba1fc6af");
    expect(systemPath({ slug: undefined as unknown as string })).toBeNull();
    expect(systemPath({ slug: "4dbbc782-f107-4462-a77e-9189de4bd4d5" })).toBeNull();
  });
});
