import { describe, expect, it } from "vitest";
import { buildScopes } from "./oidc";
import { decodeJwtPayload, hasAdminRole, projectRoles } from "./roles";

const PROJECT = "123456789";

function jwt(payload: object): string {
  const b64 = (s: string) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(s)))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${b64('{"alg":"RS256"}')}.${b64(JSON.stringify(payload))}.firma`;
}

describe("decodeJwtPayload", () => {
  it("decodes base64url payloads with UTF-8", () => {
    expect(decodeJwtPayload(jwt({ name: "Ñuñoa José" }))).toEqual({ name: "Ñuñoa José" });
  });

  it("returns null for opaque tokens", () => {
    expect(decodeJwtPayload("opaque-token")).toBeNull();
    expect(decodeJwtPayload("a.%%%.c")).toBeNull();
  });
});

describe("projectRoles", () => {
  it("reads the project-specific roles claim", () => {
    const claims = { [`urn:zitadel:iam:org:project:${PROJECT}:roles`]: { admin: { "1": "org.example" } } };
    expect(projectRoles(claims, PROJECT)).toEqual(["admin"]);
  });

  it("falls back to the generic roles claim", () => {
    const claims = { "urn:zitadel:iam:org:project:roles": { viewer: {} } };
    expect(projectRoles(claims, PROJECT)).toEqual(["viewer"]);
  });

  it("returns null when there is no roles claim", () => {
    expect(projectRoles({ sub: "x" }, PROJECT)).toBeNull();
  });
});

describe("hasAdminRole", () => {
  it("is true with admin in the access token", () => {
    const token = jwt({ [`urn:zitadel:iam:org:project:${PROJECT}:roles`]: { admin: {} } });
    expect(hasAdminRole(token, undefined, PROJECT)).toBe(true);
  });

  it("is false when roles exist but admin is missing", () => {
    const token = jwt({ [`urn:zitadel:iam:org:project:${PROJECT}:roles`]: { viewer: {} } });
    expect(hasAdminRole(token, undefined, PROJECT)).toBe(false);
  });

  it("uses the ID token claims when the access token is opaque", () => {
    const idClaims = { "urn:zitadel:iam:org:project:roles": { admin: {} } };
    expect(hasAdminRole("opaque", idClaims, PROJECT)).toBe(true);
  });

  it("is unknown (null) without any roles claim", () => {
    expect(hasAdminRole("opaque", {}, PROJECT)).toBeNull();
  });
});

describe("buildScopes", () => {
  it("requests the project audience and roles", () => {
    expect(buildScopes(PROJECT).split(" ")).toEqual([
      "openid",
      "profile",
      "email",
      `urn:zitadel:iam:org:project:id:${PROJECT}:aud`,
      "urn:zitadel:iam:org:projects:roles",
    ]);
  });
});
