import { describe, expect, it } from "vitest";
import { firmaPeruRows } from "./firma-peru";
import { emptyProfile } from "./profile-validation";

const LETTER = { w: 612, h: 792 };
const value = (rows: ReturnType<typeof firmaPeruRows>, param: string) => rows.find((r) => r.param === param)?.value;

describe("firmaPeruRows", () => {
  it("maps level, TSA, reason and position", () => {
    const rows = firmaPeruRows(
      { ...emptyProfile(null), signature_level: "T", tsa_url: "http://tsa", reason: "Doy fe", stamp_x: 0.5, stamp_y: 0.25 },
      LETTER,
      3
    );
    expect(value(rows, "signatureLevel")).toBe("T");
    expect(value(rows, "webTsa")).toBe("http://tsa");
    expect(value(rows, "signatureReason")).toBe("Doy fe");
    expect(value(rows, "positionx")).toBe("306");
    expect(value(rows, "positiony")).toBe("198");
  });

  it("resolves stampPage from the page mode", () => {
    const base = emptyProfile(null);
    expect(value(firmaPeruRows({ ...base, page_mode: "first" }, LETTER, 3), "stampPage")).toBe("1");
    expect(value(firmaPeruRows({ ...base, page_mode: "last" }, LETTER, 3), "stampPage")).toBe("3");
    expect(value(firmaPeruRows({ ...base, page_mode: "list", pages: [2, 4] }, LETTER, 5), "stampPage")).toBe("2");
  });

  it("uses an empty webTsa for level B and no position for the default", () => {
    const rows = firmaPeruRows({ ...emptyProfile(null), tsa_url: "http://tsa" }, LETTER, 1);
    expect(value(rows, "webTsa")).toBe('""');
    expect(value(rows, "positionx")).toBe("—");
  });
});
