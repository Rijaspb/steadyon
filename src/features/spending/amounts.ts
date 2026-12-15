const GBP = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

/** Whole pounds, for example "£120". */
export const formatPounds = (pounds: number) => GBP.format(pounds);

const GBP_PENCE = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

/** Money saved as whole pence, shown with pence, for example 2460 becomes "£24.60". */
export const formatPence = (pence: number) => GBP_PENCE.format(pence / 100);

/** Keeps digits only (no pence, no minus), at most five, without leading zeros. */
export const cleanPounds = (text: string) =>
  text.replace(/\D/g, "").slice(0, 5).replace(/^0+(?=\d)/, "");

export const toPounds = (text: string) => (text === "" ? 0 : Number(text));

/** 75% of what you usually spend, to the nearest £5, and at least £1. 0 if nothing typed. */
export function suggestNudge(usualPounds: number) {
  if (usualPounds <= 0) return 0;
  return Math.max(1, Math.round((usualPounds * 0.75) / 5) * 5);
}
