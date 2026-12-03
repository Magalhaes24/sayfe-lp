/**
 * @jest-environment node
 */
import { webcrypto, generateKeyPairSync } from "crypto";
import { TextEncoder, TextDecoder } from "util";

let isAdminPrivateKey;
let encryptForAdmin;
let decryptAdminPayload;

beforeAll(() => {
  Object.defineProperty(global, "crypto", { value: webcrypto, configurable: true });
  Object.assign(global, { TextEncoder, TextDecoder, btoa: global.btoa, atob: global.atob });
  ({ isAdminPrivateKey, encryptForAdmin, decryptAdminPayload } = require("./secureCrypto"));
});

// Throwaway pairs made for each run; the real key never appears in tests.
const pair = () =>
  generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" }
  });

test("a message opens with the matching private key", async () => {
  const keys = pair();
  const sealed = await encryptForAdmin({ email: "pessoa@example.com" }, keys.publicKey);
  expect(JSON.stringify(sealed)).not.toContain("pessoa@example.com");
  expect(await decryptAdminPayload(sealed, keys.privateKey)).toEqual({ email: "pessoa@example.com" });
  expect(await isAdminPrivateKey(keys.privateKey, keys.publicKey)).toBe(true);
});

test("any other file is refused", async () => {
  expect(await isAdminPrivateKey(pair().privateKey, pair().publicKey)).toBe(false);
  expect(await isAdminPrivateKey(pair().privateKey)).toBe(false);
  expect(await isAdminPrivateKey("not a key")).toBe(false);
  expect(await isAdminPrivateKey("")).toBe(false);
});
