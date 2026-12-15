import { Counter, ModeOfOperation, utils } from "aes-js";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import Storage from "expo-sqlite/kv-store";

/*
 * Keeps the Supabase session encrypted on the phone. The session is too big for
 * the keychain, so only the AES key goes there; the encrypted text goes in
 * SQLite. Each write uses a new random starting counter.
 */
const KEY_NAME = "steadyon.session-key";
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

let keyPromise: Promise<Uint8Array> | null = null;

async function loadKey() {
  const saved = await SecureStore.getItemAsync(KEY_NAME, options);
  if (saved) return utils.hex.toBytes(saved);
  const key = Crypto.getRandomBytes(32);
  await SecureStore.setItemAsync(KEY_NAME, utils.hex.fromBytes(key), options);
  return key;
}

function getKey() {
  keyPromise ??= loadKey().catch((error) => {
    keyPromise = null; // try again next time
    throw error;
  });
  return keyPromise;
}

const cipher = (key: Uint8Array, start: Uint8Array) =>
  new ModeOfOperation.ctr(key, new Counter(new Uint8Array(start)));

export const sessionStorage = {
  async getItem(name: string) {
    const saved = await Storage.getItem(name);
    if (!saved) return null;
    const [start, data] = saved.split(":");
    if (!start || !data) return null;
    const bytes = cipher(await getKey(), utils.hex.toBytes(start)).decrypt(utils.hex.toBytes(data));
    return utils.utf8.fromBytes(bytes);
  },
  async setItem(name: string, value: string) {
    const start = Crypto.getRandomBytes(16);
    const data = cipher(await getKey(), start).encrypt(utils.utf8.toBytes(value));
    await Storage.setItem(name, `${utils.hex.fromBytes(start)}:${utils.hex.fromBytes(data)}`);
  },
  async removeItem(name: string) {
    await Storage.removeItem(name);
  },
};
