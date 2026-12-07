import assert from "node:assert/strict";
import axios from "axios";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom" });
try {
  const { api } = await server.ssrLoadModule("/src/lib/api.ts");
  const { getErrorCode } = await server.ssrLoadModule("/src/shared/errors/get-error-code.ts");
  const request = async (error) => {
    api.defaults.adapter = () => Promise.reject(error);
    try { await api.get("/test"); assert.fail("request should fail"); } catch (cause) { return cause; }
  };
  const response = { status: 404, statusText: "Not Found", headers: {}, config: {}, data: { code: "PACKAGE_NOT_FOUND" } };
  const apiError = await request(new axios.AxiosError("failure", "ERR_BAD_RESPONSE", {}, null, response));
  assert.equal(getErrorCode(apiError), "PACKAGE_NOT_FOUND");
  assert.equal(apiError.status, 404);
  api.defaults.adapter = () => Promise.resolve({ status: 200, statusText: "OK", headers: {}, config: {}, data: { success: false, code: "BAD_REQUEST" } });
  let bodyError;
  try { await api.get("/test"); assert.fail("success false should fail"); } catch (cause) { bodyError = cause; }
  assert.equal(getErrorCode(bodyError), "BAD_REQUEST");
  assert.equal(getErrorCode(await request(new axios.AxiosError("network", "ERR_NETWORK"))), "NETWORK_ERROR");
  assert.equal(getErrorCode(await request(new axios.AxiosError("timeout", "ECONNABORTED"))), "TIMEOUT");
  const cancelled = new axios.CanceledError();
  assert.equal(await request(cancelled), cancelled);
  console.log("API error transport passed");
} finally { await server.close(); }
