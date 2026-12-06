import { site } from "@/data/site";

/** Maroon strip with gold section names, fixed to the bottom of the viewport. */
export default function Ticker() {
  const row = site.ticker.map(([k, v]) => (
    <span key={k} className="ticker-item">
      <b>✦ {k}</b> {v}
    </span>
  ));
  return (
    <div className="ticker" aria-hidden>
      <div className="ticker-track">
        {row}
        {row}
      </div>
    </div>
  );
}
