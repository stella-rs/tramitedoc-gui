import { describe, expect, it } from "vitest";
import type { TestSignResult, ValidatedSignature } from "@/api";
import { buildCases, caseKey, expectedRejection, failureReason, summarize, verdict, type RunState } from "./test-runs";

const sig = (over: Partial<ValidatedSignature> = {}): ValidatedSignature => ({
  field_name: "Signature1",
  name: "PRUEBA PEREZ JUAN CARLOS",
  dni: "12345678",
  location: "",
  reason: "Firma Digital",
  date: "2026-11-13T10:00:00Z",
  is_visto_bueno: false,
  valid: true,
  structural_valid: true,
  crypto_valid: true,
  trust_chain_verified: false,
  error: "",
  width_pt: 200,
  height_pt: 60,
  ...over,
});

const result = (over: Partial<TestSignResult> = {}): TestSignResult => ({
  template: "a4-1p",
  profile_id: null,
  ok: true,
  error: null,
  duration_ms: 120,
  pages_stamped: 1,
  filename: "a4-1p-firmado.pdf",
  pdf_base64: "JVBERi0=",
  validation: { valid: true, count: 1, message: "Documento válido", signatures: [sig()] },
  ...over,
});

const done = (over: Partial<TestSignResult> = {}): RunState => ({ status: "done", result: result(over) });

describe("buildCases / caseKey", () => {
  it("crosses templates and profiles in template order", () => {
    const cases = buildCases(["a4-1p", "a4-3p"], [null, "p1"]);
    expect(cases.map(caseKey)).toEqual(["a4-1p|-", "a4-1p|p1", "a4-3p|-", "a4-3p|p1"]);
  });
});

describe("verdict", () => {
  it("passes a valid signature even when the test CA is not trusted", () => {
    expect(verdict(done())).toBe("pass");
  });

  it("fails when signing failed, validation is missing or invalid, or the request failed", () => {
    expect(verdict(done({ ok: false, error: "PFX inválido", validation: null }))).toBe("fail");
    expect(verdict(done({ validation: null }))).toBe("fail");
    expect(verdict(done({ validation: { valid: false, count: 1, message: "x", signatures: [sig({ valid: false })] } }))).toBe("fail");
    expect(verdict({ status: "failed", error: "Error HTTP 500" })).toBe("fail");
    expect(verdict({ status: "running" })).toBe("running");
  });
});

describe("failureReason", () => {
  it("explains the first problem found", () => {
    expect(failureReason(done())).toBeNull();
    expect(failureReason(done({ ok: false, error: "PFX inválido", validation: null }))).toBe("PFX inválido");
    expect(
      failureReason(done({ validation: { valid: false, count: 1, message: "m", signatures: [sig({ valid: false, error: "Hash distinto" })] } }))
    ).toBe("Hash distinto");
    expect(failureReason({ status: "failed", error: "sin red" })).toBe("sin red");
  });
});

describe("summarize", () => {
  it("counts passed, failed and running cases", () => {
    expect(summarize([done(), done({ ok: false }), { status: "running" }])).toEqual({ total: 3, passed: 1, failed: 1, running: 1 });
  });
});

describe("negative templates (expect: rejected)", () => {
  const rejected = (over: Partial<TestSignResult>): RunState =>
    done({ expect: "rejected", ok: false, error: "tabla xref dañada", validation: null, pdf_base64: null, ...over });

  it("passes when the API refuses the PDF with an error", () => {
    const s = rejected({});
    expect(verdict(s)).toBe("pass");
    expect(failureReason(s)).toBeNull();
    expect(expectedRejection(s)).toBe("tabla xref dañada");
  });

  it("fails when the API signs it anyway", () => {
    const s = rejected({ ok: true, error: null });
    expect(verdict(s)).toBe("fail");
    expect(failureReason(s)).toMatch(/rechazara/);
    expect(expectedRejection(s)).toBeNull();
  });
});
