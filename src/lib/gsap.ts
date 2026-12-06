import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

/** Media query used to skip motion for users who ask for less of it. */
export const motionOK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, useGSAP };
