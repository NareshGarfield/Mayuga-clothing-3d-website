"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { looks, BUNDLE_DISCOUNT } from "@/data/looks";
import { formatINR } from "@/data/silks";
import { useStore } from "@/lib/store";
import { Heart, Plus } from "@/components/ui/Icons";

export default function TryTheLook() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const [active, setActive] = useState(1);
  const { addToBag, wish, toggleWish } = useStore();

  const look = looks[active];
  const total = look.pieces.reduce((a, p) => a + p.price, 0);
  const bundle = Math.round(total * (1 - BUNDLE_DISCOUNT));
  const go = (i: number) => setActive(Math.max(0, Math.min(looks.length - 1, i)));

  // Centre the active model; blur and fade the rest.
  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".model");
      const target = cards[active];
      if (!target || !track.current) return;
      const x = track.current.parentElement!.clientWidth / 2 - (target.offsetLeft + target.offsetWidth / 2);
      gsap.to(track.current, { x, duration: 0.9, ease: "power3.out" });
      cards.forEach((c, i) => {
        const d = Math.abs(i - active);
        gsap.to(c, {
          scale: d === 0 ? 1 : 0.86,
          opacity: d === 0 ? 1 : Math.max(0.25, 0.7 - d * 0.2),
          filter: d === 0 ? "blur(0px)" : `blur(${Math.min(7, 2 + d * 2)}px)`,
          duration: 0.7, ease: "power3.out",
        });
      });
      gsap.fromTo(".piece", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power2.out" });
    },
    { scope: root, dependencies: [active] }
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".look-head > *", {
          y: 30, opacity: 0, duration: 0.9, stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="look" ref={root} className="section look">
      <div className="look-head">
        <p className="eyebrow">Styled head to toe</p>
        <h2 className="display h2">Try the Look.</h2>
        <p className="muted">Eight looks, styled head to toe. Tap a look to see the pieces.</p>
      </div>

      <div className="look-layout">
        <div
          className="look-stage"
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={(e) => {
            if (startX.current === null) return;
            const dx = e.clientX - startX.current;
            if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
            startX.current = null;
          }}
        >
          <div ref={track} className="look-track">
            {looks.map((l, i) => (
              <button key={l.id} className="model" onClick={() => go(i)} aria-label={l.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image} alt={l.name} draggable={false} />
              </button>
            ))}
          </div>
          <div className="look-counter">
            <button onClick={() => go(active - 1)} aria-label="Previous look">←</button>
            <span>{active + 1} of {looks.length} · {look.name}</span>
            <button onClick={() => go(active + 1)} aria-label="Next look">→</button>
            <em>Drag or swipe</em>
          </div>
        </div>

        <aside className="look-panel">
          <p className="panel-title">In this look</p>
          <ul>
            {look.pieces.map((p) => (
              <li key={p.id} className="piece">
                <span className="thumb" style={{ background: `linear-gradient(135deg, ${p.tint[0]}, ${p.tint[1]})` }} />
                <span className="piece-info">
                  <small>{p.kind}</small>
                  <span>{p.name}</span>
                  <b>{formatINR(p.price)}</b>
                </span>
                <button className={`icon-btn ${wish.has(p.id) ? "is-on" : ""}`} onClick={() => toggleWish(p.id)} aria-label="Wishlist"><Heart filled={wish.has(p.id)} /></button>
                <button className="icon-btn" onClick={() => addToBag([p])} aria-label={`Add ${p.name} to bag`}><Plus /></button>
              </li>
            ))}
          </ul>
          <div className="bundle">
            <div>
              <small>Complete the look · save {BUNDLE_DISCOUNT * 100}%</small>
              <div><s>{formatINR(total)}</s> <strong>{formatINR(bundle)}</strong></div>
            </div>
            <button className="btn btn-maroon" onClick={() => addToBag(look.pieces)}>Add full look to bag</button>
          </div>
        </aside>
      </div>
    </section>
  );
}
