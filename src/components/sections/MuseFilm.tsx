"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { Arrow } from "@/components/ui/Icons";

const left = [1, 2, 3, 4, 5, 6].map((n) => `/moods/${n}.webp`);
const right = [1, 2, 3, 4, 5, 6].map((n) => `/bridal/${n}.webp`);

/** A column of photos that scrolls forever. The list is doubled so the loop is seamless. */
function Column({ images, reverse, fit }: { images: string[]; reverse?: boolean; fit?: boolean }) {
  return (
    <div className="col" aria-hidden>
      <div className={`col-track ${reverse ? "rev" : ""}`}>
        {[...images, ...images].map((src, i) =>
          fit ? (
            <div key={i} className="col-img col-img-fit">
              <img src={src} alt="" />
            </div>
          ) : (
            <div key={i} className="col-img" style={{ backgroundImage: `url(${src})` }} />
          )
        )}
      </div>
    </div>
  );
}

export default function MuseFilm() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [soundOn, setSoundOn] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".film-frame", {
          scale: 0.85, opacity: 0, duration: 1.1, ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 65%" },
        });
        gsap.from(".film-head > *", {
          y: 30, opacity: 0, duration: 0.9, stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = soundOn; // flip
    setSoundOn(!soundOn);
  };

  return (
    <section id="muse" ref={root} className="section film">
      <div className="film-cols left"><Column images={left} fit /></div>
      <div className="film-cols right"><Column images={right} reverse /></div>

      <div className="film-center">
        <div className="film-head">
          <p className="eyebrow center">The Muse film</p>
          <h2 className="display h2 center">
            Feel the <span className="grad">drape</span>
          </h2>
        </div>

        <div className="film-frame">
          <i className="br tl" /><i className="br tr" /><i className="br bl" /><i className="br brr" />
          <video ref={video} src="/video/hero.mp4" poster="/video/hero-poster.jpg" autoPlay muted loop playsInline />
          <button className="sound" onClick={toggleSound}>{soundOn ? "Sound on" : "Sound off"}</button>
        </div>

        <a href="#bridal" className="btn btn-maroon film-cta">Purchase the Collection <span className="btn-ico"><Arrow /></span></a>
      </div>
    </section>
  );
}
