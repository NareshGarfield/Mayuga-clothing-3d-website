"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap, useGSAP, ScrollTrigger, motionOK } from "@/lib/gsap";
import { silks, formatINR } from "@/data/silks";

// Three.js touches `window`, so load the canvas on the client only.
const RibbonCanvas = dynamic(() => import("@/components/three/RibbonCanvas"), { ssr: false });

export default function ThreeSilks() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0); // 0..1 scroll progress through the section
  const [active, setActive] = useState(0);
  const silk = silks[active];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            progress.current = self.progress;
          },
        });
        gsap.from(".weave-head > *", {
          y: 40,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 65%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="weave" ref={root} className="weave">
      <div className="weave-head">
        <h2 className="display h2">
          Three silks, <em>one weave.</em>
        </h2>
      </div>

      <div className="weave-canvas">
        <RibbonCanvas color={silk.color} progress={progress} />
      </div>

      <div className="weave-ui">
        <p className="muted">Choose a silk to weave it in</p>
        <div className="swatches">
          {silks.map((s, i) => (
            <button
              key={s.id}
              className={`swatch ${i === active ? "is-active" : ""}`}
              style={{ background: s.color }}
              onClick={() => setActive(i)}
              aria-label={s.name}
              title={s.name}
            />
          ))}
        </div>
        <div className="weave-buy">
          <div>
            <strong>{silk.name}</strong>
            <span className="muted"> · {formatINR(silk.price)}</span>
          </div>
          <button className="btn">Add to cart</button>
        </div>
      </div>
    </section>
  );
}
