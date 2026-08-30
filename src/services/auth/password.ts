import { pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";

const iterations = 210_000;
const keyLength = 32;
const digest = "sha256";

export function hashPassword(password: string, salt = randomBytes(16).toString("base64")) {
  const hash = pbkdf2Sync(password, salt, iterations, keyLength, digest).toString("base64");
  return { hash, salt };
}

export function verifyPassword(password: string, expectedHash: string, salt: string) {
  const actualHash = hashPassword(password, salt).hash;
  const actual = Buffer.from(actualHash, "base64");
  const expected = Buffer.from(expectedHash, "base64");

  if (actual.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(actual, expected);
}
