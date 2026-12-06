"use client";

import { useRef } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { silks, formatINR, type Silk } from "@/data/silks";
import { useStore } from "@/lib/store";
import { Heart, Plus } from "@/components/ui/Icons";

function SilkCard({ s }: { s: Silk }) {
  const ref = useRef<HTMLDivElement>(null);
  const { addToBag, wish, toggleWish } = useStore();

  // Tilt toward the cursor.
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, { rotateY: px * 18, rotateX: -py * 12, transformPerspective: 900, duration: 0.4, ease: "power2.out" });
  };
  const reset = () =>
    gsap.to(ref.current, { rotateY: 0, rotateX: 0, scale: 1, duration: 0.6, ease: "power3.out" });

  const [l1, ...rest] = s.name.toUpperCase().split(" ");

  return (
    <div
      ref={ref}
      className="silk-card"
      style={{ background: s.color }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onPointerDown={() => gsap.to(ref.current, { scale: 0.96, duration: 0.15 })}
      onPointerUp={() => gsap.to(ref.current, { scale: 1, duration: 0.3, ease: "back.out(2)" })}
    >
      <h3 className="silk-title" style={{ color: s.deep }} aria-label={s.name}>
        {l1}
        <br />
        {rest.join(" ")}
      </h3>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="silk-model" src={s.card} alt="" draggable={false} />
      <button
        className={`silk-heart ${wish.has(s.id) ? "is-on" : ""}`}
        onClick={() => toggleWish(s.id)}
        aria-label="Wishlist"
      >
        <Heart filled={wish.has(s.id)} />
      </button>
      <span className="silk-price">{formatINR(s.price)}</span>
      <button className="silk-add" onClick={() => addToBag([{ id: s.id, name: s.name, price: s.price }])} aria-label={`Add ${s.name} to bag`}>
        <Plus />
      </button>
    </div>
  );
}

export default function PickASilk() {
  const root = useRef<HTMLElement>(null);
  const mid = (silks.length - 1) / 2;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".silk-slot", {
          y: 100, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: ".silk-fan", start: "top 85%" },
        });
        gsap.from(".silk-head > *", {
          y: 30, opacity: 0, duration: 0.9, stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="silk" ref={root} className="section silk">
      <div className="silk-head">
        <h2 className="display h2">Pick a Silk</h2>
        <p className="muted">Tilt a card, press it, poke the silk. Hit + to drop a saree into the bag.</p>
      </div>

      <div className="silk-fan" data-lenis-prevent-touch>
        {silks.map((s, i) => {
          const d = i - mid;
          return (
            <div
              key={s.id}
              className="silk-slot"
              style={{ transform: `translateY(${Math.abs(d) ** 2 * 7}px) rotate(${d * 3}deg)` }}
            >
              <SilkCard s={s} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
