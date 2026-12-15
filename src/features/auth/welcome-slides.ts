import type { IconName } from "@/components/icon";

export type WelcomeSlide = {
  key: string;
  /** Bundled photo (require). */
  image: number;
  /** Describes the photo for VoiceOver. */
  imageLabel: string;
  /** Logo colour that stays readable on the top of the photo. */
  logoTone: "text" | "surface";
  pill: { icon: IconName; text: string };
  headline: string;
  body: string;
};

/*
 * Photos from Unsplash, free under the Unsplash Licence (no credit required):
 * - doorstep.jpg Ym1qmOgxoyg JESHOOTS.COM
 * - scooter.jpg  clYlmCaQbzY Rowan Freeman
 * - parcel.jpg   Kd27X69pYyo Vitaly Gariev (cropped around the people)
 * Do not use photos that show a delivery company's logo.
 */
export const welcomeSlides: WelcomeSlide[] = [
  {
    key: "spend",
    image: require("@/assets/images/welcome/doorstep.jpg"),
    imageLabel: "A takeaway order being handed over at a front door",
    logoTone: "surface",
    pill: { icon: "bell", text: "Steady on. £86 this month." },
    headline: "Stop the spend before you tap order.",
    body: "See what you’ve spent this month, right when you’re tempted to order.",
  },
  {
    key: "nudge",
    image: require("@/assets/images/welcome/scooter.jpg"),
    imageLabel: "A delivery rider on a scooter at night",
    logoTone: "surface",
    pill: { icon: "bell", text: "Steady on. Still ordering?" },
    headline: "A nudge, never a block.",
    body: "Open a takeaway app and we’ll show your month so far. You still decide.",
  },
  {
    key: "log",
    image: require("@/assets/images/welcome/parcel.jpg"),
    imageLabel: "A parcel being delivered at a front door",
    logoTone: "text",
    pill: { icon: "check", text: "Order saved. £18.50" },
    headline: "Log an order in seconds.",
    body: "Type it in or add it from a screenshot. Your screenshots never leave your phone.",
  },
];
