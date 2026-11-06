import { describe, expect, it } from "vitest";
import type { AuditEntry } from "@/api";
import { EMPTY_FILTERS, distinctActions, filterAudit } from "./audit-filters";

const entry = (over: Partial<AuditEntry>): AuditEntry => ({
  id: "1",
  api_key_id: "k1",
  key_name: "SGD",
  action: "sign",
  pfx_domain: "sgd.gob.pe",
  pdf_hash: "abc",
  pages_stamped: 1,
  success: true,
  error: null,
  ts: "2026-11-01T10:00:00Z",
  ...over,
});

const data = [
  entry({ id: "1" }),
  entry({ id: "2", success: false, error: "PIN incorrecto", action: "sign_membrete" }),
  entry({ id: "3", key_name: "Numerador", pfx_domain: "num.gob.pe" }),
];

describe("filterAudit", () => {
  it("returns everything with empty filters", () => expect(filterAudit(data, EMPTY_FILTERS)).toHaveLength(3));
  it("filters by status", () => {
    expect(filterAudit(data, { ...EMPTY_FILTERS, status: "error" }).map((e) => e.id)).toEqual(["2"]);
    expect(filterAudit(data, { ...EMPTY_FILTERS, status: "ok" })).toHaveLength(2);
  });
  it("filters by action", () => expect(filterAudit(data, { ...EMPTY_FILTERS, action: "sign_membrete" })).toHaveLength(1));
  it("searches text case-insensitively", () => {
    expect(filterAudit(data, { ...EMPTY_FILTERS, text: "numerador" }).map((e) => e.id)).toEqual(["3"]);
    expect(filterAudit(data, { ...EMPTY_FILTERS, text: "pin" }).map((e) => e.id)).toEqual(["2"]);
  });
  it("lists distinct actions", () => expect(distinctActions(data)).toEqual(["sign", "sign_membrete"]));
});
