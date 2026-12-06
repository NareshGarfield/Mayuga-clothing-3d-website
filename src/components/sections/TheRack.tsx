"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { rackFilters, rackItems, type RackFilter } from "@/data/rack";
import { formatINR } from "@/data/silks";
import { useStore } from "@/lib/store";
import { Heart } from "@/components/ui/Icons";

const SIZES = [34, 36, 38, 40, 42];

export default function TheRack() {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<RackFilter>("All pieces");
  const [hover, setHover] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const visible = (cats: RackFilter[]) => filter === "All pieces" || cats.includes(filter);
  const count = (f: RackFilter) => (f === "All pieces" ? rackItems.length : rackItems.filter((r) => r.cats.includes(f)).length);
  const hovered = rackItems.find((r) => r.id === hover);

  // Hangers slide on and off the rail when the filter changes.
  useGSAP(
    () => {
      const w = window.matchMedia("(max-width: 700px)").matches ? 120 : 170;
      rackItems.forEach((r) => {
        const show = visible(r.cats);
        gsap.to(`[data-item="${r.id}"]`, {
          width: show ? w : 0,
          opacity: show ? 1 : 0,
          scale: show ? 1 : 0.7,
          duration: 0.65,
          ease: "power3.inOut",
        });
      });
    },
    { scope: root, dependencies: [filter] }
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".hanger-item", {
          y: -40, opacity: 0, filter: "blur(10px)", duration: 1, ease: "power3.out", stagger: 0.05,
          scrollTrigger: { trigger: ".rack-rail", start: "top 80%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const shown = rackItems.filter((r) => visible(r.cats));

  return (
    <section id="rack" ref={root} className="section rack">
      <p className="eyebrow center">The collection</p>
      <h2 className="display h2 center">
        Every silk, <span className="grad">on the rail.</span>
      </h2>

      <div className="chips">
        {rackFilters.map((f) => (
          <button key={f} className={`chip ${filter === f ? "is-active" : ""}`} onClick={() => setFilter(f)}>
            {f} <i>{count(f)}</i>
          </button>
        ))}
      </div>

      <div className="rack-scroll">
        <div className="rack-rail">
          <span className="rod" />
          {rackItems.map((r) => (
            <button
              key={r.id}
              data-item={r.id}
              className={`hanger-item ${hover === r.id ? "is-hover" : ""}`}
              onMouseEnter={() => setHover(r.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(r.id)}
              onBlur={() => setHover(null)}
              onClick={() => setOpen(r.id)}
              aria-label={`${r.name}, ${formatINR(r.price)}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.image} alt="" draggable={false} />
            </button>
          ))}
        </div>
      </div>

      <p className="rack-caption">
        {hovered ? (
          <>
            <b>{hovered.name}</b> · {formatINR(hovered.price)}
          </>
        ) : (
          <span className="muted">Hover a hanger. Click to take it off the rail.</span>
        )}
      </p>
      <p className="rack-fine muted">Explore the collection · {shown.length} pieces · Demo illustrations</p>

      {open && <RackDetail id={open} list={shown} onClose={() => setOpen(null)} onNav={setOpen} />}
    </section>
  );
}

function RackDetail({
  id, list, onClose, onNav,
}: {
  id: string;
  list: typeof rackItems;
  onClose: () => void;
  onNav: (id: string) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const { addToBag, wish, toggleWish } = useStore();
  const [side, setSide] = useState<"Front" | "Back">("Front");
  const [size, setSize] = useState<number | null>(null);

  const idx = Math.max(0, list.findIndex((r) => r.id === id));
  const item = list[idx] ?? rackItems.find((r) => r.id === id)!;
  const step = (n: number) => onNav(list[(idx + n + list.length) % list.length].id);

  // Lift the piece into the centre whenever it changes.
  useGSAP(
    () => {
      gsap.fromTo(".detail-img", { y: -80, scale: 0.55, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.8, ease: "power3.out" });
      gsap.fromTo(".detail-info > *", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, delay: 0.25 });
      setSize(null);
      setSide("Front");
    },
    { scope: wrap, dependencies: [id] }
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, list]);

  return (
    <div ref={wrap} className="detail" data-lenis-prevent role="dialog" aria-modal="true" aria-label={item.name}>
      <button className="detail-close" onClick={onClose}>Close ×</button>
      <button className="detail-arrow left" onClick={() => step(-1)} aria-label="Previous">←</button>
      <button className="detail-arrow right" onClick={() => step(1)} aria-label="Next">→</button>

      <div className={`detail-stage ${side === "Back" ? "is-back" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="detail-img" src={item.image} alt={item.name} />
      </div>

      <div className="detail-info">
        <p className="detail-name">{item.name}</p>
        <p className="detail-price">{formatINR(item.price)}</p>
        <div className="toggle">
          {(["Front", "Back"] as const).map((s) => (
            <button key={s} className={side === s ? "is-on" : ""} onClick={() => setSide(s)}>{s}</button>
          ))}
        </div>
        <div className="sizes">
          {SIZES.map((s) => (
            <button key={s} className={size === s ? "is-on" : ""} onClick={() => setSize(s)}>{s}</button>
          ))}
        </div>
        <div className="detail-cta">
          <button
            className="btn btn-maroon"
            disabled={size === null}
            onClick={() => {
              addToBag([{ id: `${item.id}-${size}`, name: `${item.name} (${size})`, price: item.price }]);
              onClose();
            }}
          >
            {size === null ? "Select a size" : "Add to bag"}
          </button>
          <button className={`icon-btn ${wish.has(item.id) ? "is-on" : ""}`} onClick={() => toggleWish(item.id)} aria-label="Wishlist">
            <Heart filled={wish.has(item.id)} />
          </button>
        </div>
        <a className="detail-link" href="#weave" onClick={onClose}>See availability</a>
      </div>
    </div>
  );
}
