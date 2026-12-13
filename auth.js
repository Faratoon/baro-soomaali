// Username + password-ka waalidka: PBKDF2 (SHA-256, 100k) — qalabka gudihiisa, server ma jiro.
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(pass, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, key, 256);
}

export async function makePass(pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { salt: b64(salt), hash: b64(await derive(pass, salt)) };
}

export async function checkPass(pass, rec) {
  if (!rec?.salt || !rec?.hash) return false;
  return b64(await derive(pass, unb64(rec.salt))) === rec.hash;
}

export const unlocked = () => sessionStorage.getItem("baro.unlocked") === "1";
export const unlock = () => sessionStorage.setItem("baro.unlocked", "1");
export const lock = () => sessionStorage.removeItem("baro.unlocked");
