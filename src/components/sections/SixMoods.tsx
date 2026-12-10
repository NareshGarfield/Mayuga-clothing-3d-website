"use client";

import { useRef } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { moods } from "@/data/moods";

/** Six saree "moods" inside golden temple-arch (gopuram) windows. */
export default function SixMoods() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".mood", {
          y: 80, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1,
          scrollTrigger: { trigger: ".moods-row", start: "top 80%" },
        });
        gsap.from(".moods-head > *", {
          y: 30, opacity: 0, duration: 0.9, stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="moods" ref={root} className="section moods">
      {/* Shared arch outline (ogee), reused by every frame via clip-path: url(#gopuram) */}
      <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
        <clipPath id="gopuram" clipPathUnits="objectBoundingBox">
          <path d="M0 1 V0.46 C0 0.3 0.36 0.26 0.5 0 C0.64 0.26 1 0.3 1 0.46 V1 Z" />
        </clipPath>
      </svg>

      <div className="moods-head">
        <div>
          <p className="eyebrow">The archive</p>
          <h2 className="display h2">
            Six Moods. <span className="grad">Timeless Drapes</span>
          </h2>
        </div>
        <p className="muted moods-note">Woven by hand, worn for a lifetime.</p>
      </div>

      <div className="moods-row">
        {moods.map((m) => (
          <figure key={m.name} className="mood">
            <div className="mood-frame">
              <span className="finial" />
              <div className="arch">
                <div className="arch-in">
                  <img className="arch-img" src={m.image} alt={m.name} />
                </div>
              </div>
            </div>
            <figcaption>{m.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
