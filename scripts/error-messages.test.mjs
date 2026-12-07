import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom" });
try {
  const { getErrorMessage, DEFAULT_ERROR_MESSAGE } = await server.ssrLoadModule("/src/shared/errors/messages-by-code.ts");
  const { LoginErrorCode } = await server.ssrLoadModule("/src/features/login/errors/error-codes.ts");
  const { PackageErrorCode } = await server.ssrLoadModule("/src/features/packages/errors/error-codes.ts");
  const { TenantErrorCode } = await server.ssrLoadModule("/src/features/tenants/errors/error-codes.ts");
  const { UserErrorCode } = await server.ssrLoadModule("/src/features/users/errors/error-codes.ts");
  const { TenantRegistrationErrorCode } = await server.ssrLoadModule("/src/features/tenant-registrations/errors/error-codes.ts");
  const { TenantRbacErrorCode } = await server.ssrLoadModule("/src/features/tenant-rbac/errors/error-codes.ts");
  const contracts = [
    [LoginErrorCode, "auth/errors/auth-errors.ts"],
    [PackageErrorCode, "platform/packages/errors/package-errors.ts"],
    [TenantErrorCode, "platform/tenants/errors/tenants-errors.ts"],
    [UserErrorCode, "platform/users/errors/users-errors.ts"],
    [TenantRegistrationErrorCode, "platform/tenant-registrations/errors/tenant-registrations-errors.ts"],
    [TenantRbacErrorCode, "platform/tenant-rbac/errors/tenant-rbac-errors.ts"],
  ];
  for (const [frontendCodes, backendPath] of contracts) {
    const source = await readFile(new URL(`../../backend/src/modules/${backendPath}`, import.meta.url), "utf8");
    const backendCodes = [...source.matchAll(/:\s*'([A-Z][A-Z0-9_]+)'/g)].map((match) => match[1]);
    assert.deepEqual(Object.values(frontendCodes).sort(), backendCodes.sort(), backendPath);
  }
  for (const code of [...contracts.flatMap(([codes]) => Object.values(codes)), "BAD_REQUEST", "UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "TOO_MANY_REQUESTS", "INTERNAL_SERVER_ERROR", "NETWORK_ERROR", "TIMEOUT"]) {
    assert.notEqual(getErrorMessage(code), DEFAULT_ERROR_MESSAGE, code);
  }
  assert.equal(getErrorMessage(), DEFAULT_ERROR_MESSAGE);
  assert.equal(getErrorMessage("NOT_YET_DEFINED"), DEFAULT_ERROR_MESSAGE);
  assert.equal(getErrorMessage("toString"), DEFAULT_ERROR_MESSAGE);
  assert.notEqual(getErrorMessage("NETWORK_ERROR"), getErrorMessage("TIMEOUT"));
  console.log("Error message mappings passed");
} finally {
  await server.close();
}
