import type { Spending } from "./types";

let saved: Spending = {};

export const saveToMemory = (spending: Spending) => {
  saved = spending;
};

export const loadFromMemory = () => saved;
