// Builds the example on "How the nudge works" from what the user typed. Plain functions.
import { categories, type CategoryId } from "@/features/categories";

import { formatPounds, toPounds } from "./amounts";
import { getDraft, getTicked } from "./draft";
import type { Spending } from "./types";

export type ShieldExample = { appName: string; line: string };

/** The ticked categories with valid amounts, from what is typed right now. */
export function spendingFromDrafts(): Spending {
  const spending: Spending = {};
  for (const { id } of categories) {
    if (!getTicked().includes(id)) continue;
    const draft = getDraft(id);
    const usualPounds = toPounds(draft.usual);
    const nudgeAtPounds = toPounds(draft.nudge);
    if (usualPounds > 0 && nudgeAtPounds > 0) spending[id] = { usualPounds, nudgeAtPounds };
  }
  return spending;
}

// Apple never says which apps were picked, so the app name is an example for the first category.
const exampleApp: Record<CategoryId, string> = {
  takeaway: "Uber Eats",
  shopping: "Amazon",
  games: "PUBG",
};

const words: Record<CategoryId, string> = {
  takeaway: "takeaways",
  shopping: "shopping",
  games: "games",
};

// Used when nothing has been typed: the numbers from the drawing.
const drawing: Spending = {
  takeaway: { usualPounds: 90, nudgeAtPounds: 90 },
  shopping: { usualPounds: 60, nudgeAtPounds: 60 },
};

/**
 * The shield shows once you reach your amount, so the first category is at its amount.
 * The others are shown at about two thirds of theirs (to the nearest £5, at least £1).
 */
export function buildShieldExample(spending: Spending): ShieldExample {
  const ids = categories.map((c) => c.id).filter((id) => spending[id]);
  const source = ids.length > 0 ? spending : drawing;
  const shown = ids.length > 0 ? ids : (["takeaway", "shopping"] as CategoryId[]);

  const parts = shown.map((id, index) => {
    const at = source[id]?.nudgeAtPounds ?? 0;
    const sofar = index === 0 ? at : Math.min(at, Math.max(1, Math.round((at * 2) / 3 / 5) * 5));
    return `${formatPounds(sofar)} of ${formatPounds(at)} on ${words[id]}`;
  });

  return { appName: exampleApp[shown[0]], line: `${parts.join(", ")}.` };
}
