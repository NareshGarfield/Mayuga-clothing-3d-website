"use client";

import { useRef } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { site } from "@/data/site";

export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".footer-line", {
          yPercent: 100,
          duration: 1,
          ease: "power4.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
        gsap.from(".footer-mark", {
          opacity: 0,
          y: 60,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 60%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <footer ref={root} className="footer">
      <div className="footer-inner">
        <h2 className="display footer-head">
          <span className="mask">
            <span className="footer-line">Generational Craft on Every Loom.</span>
          </span>
          <span className="mask">
            <span className="footer-line">Draped for today.</span>
          </span>
        </h2>
        <div className="footer-mark display" aria-hidden>
          {site.wordmark}
        </div>
      </div>
      <p className="footer-fine">© {new Date().getFullYear()} {site.brand}. Demo site — replace all placeholder content.</p>
    </footer>
  );
}
