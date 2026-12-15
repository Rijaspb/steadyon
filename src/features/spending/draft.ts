// What is typed on "Add your spending", kept in memory so going back and forward loses nothing.
import type { SpendingKey } from "@/features/categories";

export type Draft = { usual: string; nudge: string };

const drafts: Partial<Record<SpendingKey, Draft>> = {};

export const getDraft = (id: SpendingKey): Draft => drafts[id] ?? { usual: "", nudge: "" };

export const setDraft = (id: SpendingKey, draft: Draft) => {
  drafts[id] = draft;
};
