"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { site } from "@/data/site";
import { Arrow } from "@/components/ui/Icons";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const [videoOk, setVideoOk] = useState(true);
  const words = site.tagline.split(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".hero-word", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.09, delay: 0.2 });
        gsap.from(".hero-kicker, .hero-sub, .hero-actions", {
          opacity: 0, y: 20, duration: 1, delay: 0.8, stagger: 0.12,
        });
        // The media frame shrinks into a rounded card as you scroll away.
        gsap.to(".hero-media", {
          scale: 0.9, borderRadius: 36, ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="top" ref={root} className="hero">
      <div className="hero-media">
        {videoOk && (
          <video
            className="hero-video"
            src="/video/hero.mp4"
            poster="/video/hero-poster.jpg"
            autoPlay muted loop playsInline
            onError={() => setVideoOk(false)}
          />
        )}
        <div className="hero-shade" />
      </div>
      <div className="hero-copy">
        <p className="hero-kicker">● Kanchipuram style · Pure zari · Handwoven silk</p>
        <h1 className="display hero-title">
          {words.map((w, i) => (
            <span className="mask" key={i}>
              <span className="hero-word">{w}&nbsp;</span>
            </span>
          ))}
        </h1>
        <p className="hero-sub">
          {site.brand} brings the temple looms home: silk in heritage colours, bordered in real zari and finished by hand.
        </p>
        <div className="hero-actions">
          <a href="#look" className="btn btn-maroon">Try the Look <span className="btn-ico"><Arrow /></span></a>
          <a href="#rack" className="btn btn-white">Browse the Rack <span className="btn-ico btn-ico-dark"><Arrow /></span></a>
        </div>
      </div>
    </section>
  );
}
