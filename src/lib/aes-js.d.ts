// The parts of aes-js that session-storage.ts uses (the package has no types).
declare module "aes-js" {
  export class Counter {
    constructor(initialValue: Uint8Array);
  }
  export const ModeOfOperation: {
    ctr: new (
      key: Uint8Array,
      counter: Counter,
    ) => { encrypt(data: Uint8Array): Uint8Array; decrypt(data: Uint8Array): Uint8Array };
  };
  export const utils: {
    hex: { toBytes(text: string): Uint8Array; fromBytes(bytes: Uint8Array): string };
    utf8: { toBytes(text: string): Uint8Array; fromBytes(bytes: Uint8Array): string };
  };
}
