// What is ticked and typed on "Add your spending", kept in memory so going back and forward
// loses nothing, and so an unticked category keeps its numbers if it is ticked again.
import type { CategoryId } from "@/features/categories";

export type Draft = { usual: string; nudge: string };

const drafts: Partial<Record<CategoryId, Draft>> = {};
let ticked: CategoryId[] = [];

export const getDraft = (id: CategoryId): Draft => drafts[id] ?? { usual: "", nudge: "" };

export const setDraft = (id: CategoryId, draft: Draft) => {
  drafts[id] = draft;
};

export const getTicked = () => ticked;

export const setTicked = (ids: CategoryId[]) => {
  ticked = ids;
};
