import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

function leiteAb(pin: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(pin, salt, 32, (fehler, schluessel) => (fehler ? reject(fehler) : resolve(schluessel)));
  });
}

/** 4-stellige PIN, zufällig und mit führenden Nullen. */
export function erzeugePin(): string {
  return randomInt(0, 10_000).toString().padStart(4, "0");
}

export async function hashePin(pin: string): Promise<{ pinHash: string; pinSalt: string }> {
  const pinSalt = randomBytes(16).toString("hex");
  const pinHash = (await leiteAb(pin, pinSalt)).toString("hex");
  return { pinHash, pinSalt };
}

export async function pruefePin(pin: string, pinHash: string, pinSalt: string): Promise<boolean> {
  const erwartet = Buffer.from(pinHash, "hex");
  const ist = await leiteAb(pin, pinSalt);
  return erwartet.length === ist.length && timingSafeEqual(erwartet, ist);
}
