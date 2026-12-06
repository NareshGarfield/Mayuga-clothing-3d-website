"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { useStore } from "@/lib/store";
import { Arrow, Bag, Heart } from "@/components/ui/Icons";

/** Glass pill nav with scroll-spy, wishlist and bag counters. */
export default function Navbar() {
  const [active, setActive] = useState<string>("");
  const { bagCount, wish } = useStore();

  useEffect(() => {
    const sections = ["top", ...site.nav.map((n) => n.id)]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Primary">
        <a href="#top" className="nav-brand" aria-label={`${site.brand} home`}>
          <Image src={site.logo} alt="" width={40} height={40} className="nav-logo" />
          <span>{site.brand}</span>
        </a>
        <ul className="nav-links">
          <li><a href="#top" className={active === "top" ? "is-active" : undefined}>Home</a></li>
          {site.nav.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} className={active === n.id ? "is-active" : undefined}>{n.label}</a>
            </li>
          ))}
        </ul>
        <span className="nav-icon" title="Wishlist"><Heart filled={wish.size > 0} />{wish.size > 0 && <i>{wish.size}</i>}</span>
        <span className="nav-icon" title="Bag"><Bag />{bagCount > 0 && <i>{bagCount}</i>}</span>
        <a href="#weave" className="nav-cta">{site.cta} <Arrow /></a>
      </nav>
    </header>
  );
}
