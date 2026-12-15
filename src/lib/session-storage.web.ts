// Browser preview only. `localStorage` does not exist while the server renders.
const store = () => (typeof window === "undefined" ? null : window.localStorage);

export const sessionStorage = {
  getItem: async (name: string) => store()?.getItem(name) ?? null,
  setItem: async (name: string, value: string) => store()?.setItem(name, value),
  removeItem: async (name: string) => store()?.removeItem(name),
};
