import type { TestSignResult } from "@/api";

/** One cell of the test matrix: a bundled template signed with a profile (null = sin perfil). */
export interface TestCase {
  template: string;
  profileId: string | null;
}

export type RunState =
  | { status: "running" }
  | { status: "done"; result: TestSignResult }
  /** The request itself failed (network, 4xx/5xx), so there is no result body. */
  | { status: "failed"; error: string };

export type Verdict = "pass" | "fail" | "running";

const NO_PROFILE = "-";

export function caseKey(c: TestCase): string {
  return `${c.template}|${c.profileId ?? NO_PROFILE}`;
}

/** Templates × profiles, in template order (the order "Ejecutar todas" runs them). */
export function buildCases(templates: string[], profileIds: (string | null)[]): TestCase[] {
  return templates.flatMap((template) => profileIds.map((profileId) => ({ template, profileId })));
}

/** The run was a negative case (the API must refuse the template). */
export function expectsRejection(result: TestSignResult): boolean {
  return result.expect === "rejected";
}

/**
 * Passes when the API signed it and every signature validates (an untrusted test CA is expected, not a failure);
 * a negative template passes when the API refuses it with an error.
 */
export function verdict(state: RunState): Verdict {
  if (state.status === "running") return "running";
  if (state.status === "failed") return "fail";
  const { ok, error, validation } = state.result;
  if (expectsRejection(state.result)) return !ok && !!error ? "pass" : "fail";
  return ok && !!validation?.valid ? "pass" : "fail";
}

/** Note for a negative case that passed: the rejection message the API gave. */
export function expectedRejection(state: RunState): string | null {
  if (state.status !== "done" || !expectsRejection(state.result) || verdict(state) !== "pass") return null;
  return state.result.error;
}

/** Why a finished case failed, for the results list. */
export function failureReason(state: RunState): string | null {
  if (state.status === "failed") return state.error;
  if (state.status !== "done" || verdict(state) === "pass") return null;
  const r = state.result;
  if (expectsRejection(r)) return "Se esperaba que la API rechazara este PDF, pero lo firmó.";
  if (!r.ok) return r.error || "La firma falló.";
  if (!r.validation) return "La API no devolvió la validación del PDF firmado.";
  const bad = r.validation.signatures.find((s) => !s.valid);
  return bad?.error || r.validation.message || "La validación del PDF firmado no pasó.";
}

export interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  running: number;
}

export function summarize(states: RunState[]): RunSummary {
  const s: RunSummary = { total: states.length, passed: 0, failed: 0, running: 0 };
  for (const state of states) {
    const v = verdict(state);
    if (v === "pass") s.passed++;
    else if (v === "fail") s.failed++;
    else s.running++;
  }
  return s;
}
