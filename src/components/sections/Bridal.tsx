"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { bridal } from "@/data/bridal";
import { formatINR } from "@/data/silks";
import { useStore } from "@/lib/store";
import { Heart } from "@/components/ui/Icons";

const N = bridal.length;
const HALF = Math.floor(N / 2);
const offset = (i: number, active: number) => ((i - active + N + HALF) % N) - HALF;

export default function Bridal() {
  const root = useRef<HTMLElement>(null);
  const prevOff = useRef<number[]>([]);
  const touchStartX = useRef<number | null>(null);
  const touchSwiped = useRef(false);
  const wheelDistance = useRef(0);
  const wheelLocked = useRef(false);
  const wheelTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [active, setActive] = useState(0);
  const { addToBag, wish, toggleWish } = useStore();

  const go = (n: number) => setActive((a) => (a + n + N) % N);
  const cur = bridal[active];
  const id = `bridal-${active}`;

  useEffect(() => () => {
    if (wheelTimeout.current) clearTimeout(wheelTimeout.current);
  }, []);

  // Cards sit on a curve: the centre one upright, the rest tilt away and fade.
  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".bcard");
      const narrow = window.matchMedia("(max-width: 700px)").matches;
      const gap = narrow ? 150 : 270;
      cards.forEach((c, i) => {
        const d = offset(i, active);
        const a = Math.abs(d);
        const jumped = prevOff.current[i] !== undefined && Math.abs(prevOff.current[i] - d) > HALF;
        gsap.to(c, {
          x: d * gap,
          y: d * d * 18,
          rotation: d * 9,
          scale: 1 - a * 0.08,
          opacity: a > 2 ? 0 : 1 - a * 0.18,
          zIndex: 10 - a,
          duration: jumped ? 0 : 0.9,
          ease: "power3.out",
        });
        prevOff.current[i] = d;
      });
      gsap.fromTo(".b-info > *", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06 });
    },
    { scope: root, dependencies: [active] }
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".bridal-head > *", {
          y: 30, opacity: 0, duration: 0.9, stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="bridal" ref={root} className="section bridal">
      <div className="bridal-head">
        <p className="eyebrow center">For the muhurtham and every vow after</p>
        <h2 className="display h2 center">
          The <span className="grad">Bridal</span> Collection
        </h2>
      </div>

      <div
        className="bridal-stage"
        onPointerDown={(event) => {
          if (event.pointerType !== "touch") return;
          touchStartX.current = event.clientX;
          touchSwiped.current = false;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (touchStartX.current === null) return;
          const distance = event.clientX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(distance) < 50) return;
          touchSwiped.current = true;
          window.setTimeout(() => {
            touchSwiped.current = false;
          }, 0);
          if (distance < 0) go(1);
          else go(-1);
        }}
        onPointerCancel={() => {
          touchStartX.current = null;
          touchSwiped.current = false;
        }}
        onWheel={(event) => {
          if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
          event.preventDefault();
          if (wheelLocked.current) return;

          wheelDistance.current += event.deltaX;
          if (Math.abs(wheelDistance.current) < 40) return;

          if (wheelDistance.current < 0) go(-1);
          else go(1);
          wheelDistance.current = 0;
          wheelLocked.current = true;
          wheelTimeout.current = setTimeout(() => {
            wheelLocked.current = false;
          }, 450);
        }}
      >
        {bridal.map((b, i) => (
          <button
            key={b.name}
            className={`bcard ${i === active ? "is-center" : ""}`}
            onClick={() => {
              if (touchSwiped.current) {
                touchSwiped.current = false;
                return;
              }
              setActive(i);
            }}
            aria-label={b.name}
          >
            <span className="bimg" style={{ backgroundImage: `url(${b.image})` }} />
            {b.tag && <em className="btag">{b.tag}</em>}
          </button>
        ))}
      </div>

      <div className="b-info">
        <h3 className="display b-name">{cur.name}</h3>
        <p className="muted">{cur.fabric} · {cur.note}</p>
        <p className="b-price">{formatINR(cur.price)}</p>
        <div className="b-ctrls">
          <button className="round" onClick={() => go(-1)} aria-label="Previous">←</button>
          <button className="btn btn-maroon" onClick={() => addToBag([{ id, name: cur.name, price: cur.price }])}>Add to cart</button>
          <button className={`round ${wish.has(id) ? "is-on" : ""}`} onClick={() => toggleWish(id)} aria-label="Wishlist"><Heart filled={wish.has(id)} /></button>
          <button className="round" onClick={() => go(1)} aria-label="Next">→</button>
        </div>
      </div>
    </section>
  );
}
