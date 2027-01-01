import { promisify } from "node:util";
import { pbkdf2, timingSafeEqual } from "node:crypto";

const pbkdf2Promisified = promisify(pbkdf2);

export async function verifyDjangoPassword(
  password: string,
  encoded: string,
): Promise<boolean> {
  const decoded = decode(encoded);
  if (!decoded) return false;

  const { iterationsNumber, salt, hashBuffer } = decoded;
  const derivedKey = await pbkdf2Promisified(
    password,
    salt,
    iterationsNumber,
    32,
    "sha256",
  );

  if (derivedKey.byteLength !== hashBuffer.byteLength) return false;

  return timingSafeEqual(derivedKey, hashBuffer);
}

function decode(encoded: string) {
  const decoded = encoded.split("$");
  if (decoded.length !== 4) return null;

  const [algorithm, iterationsText, salt, hashText] = decoded;
  if (algorithm !== "pbkdf2_sha256" || !iterationsText || !salt || !hashText) {
    return null;
  }

  const iterationsNumber = Number(iterationsText);
  if (!Number.isInteger(iterationsNumber) || iterationsNumber < 1) return null;
  const hashBuffer = Buffer.from(hashText, "base64");

  return {
    iterationsNumber,
    salt,
    hashBuffer,
  };
}
