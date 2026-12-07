"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, motionOK } from "@/lib/gsap";
import { reels } from "@/data/reels";

const N = reels.length;
const HALF = Math.floor(N / 2);
// Signed distance of card i from the active one, wrapped to [-HALF, N-HALF-1].
const offset = (i: number, active: number) => ((i - active + N + HALF) % N) - HALF;
const formatTime = (time: number) => `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}`;
const parseDuration = (duration: string) => duration.split(":").reduce((total, part) => total * 60 + Number(part), 0);

export default function MuseReels() {
  const root = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchSwiped = useRef(false);
  const wheelDistance = useRef(0);
  const wheelLocked = useRef(false);
  const wheelTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const fullVideoRef = useRef<HTMLVideoElement>(null);
  const playButtonTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controlsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevOff = useRef<number[]>([]);
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);
  const [full, setFull] = useState(false);
  const [muted, setMuted] = useState(true);
  const [inView, setInView] = useState(false);
  const [showPlayButton, setShowPlayButton] = useState(true);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(0);

  const next = () => setActive((a) => (a + 1) % N);
  const prev = () => setActive((a) => (a - 1 + N) % N);
  const revealControls = () => {
    setControlsVisible(true);
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    controlsTimeout.current = setTimeout(() => setControlsVisible(false), 2500);
  };
  const handleVideoPlaying = () => {
    if (playButtonTimeout.current) clearTimeout(playButtonTimeout.current);
    setShowPlayButton(true);
    playButtonTimeout.current = setTimeout(() => setShowPlayButton(false), 1000);
  };
  const handleVideoPause = () => {
    if (playButtonTimeout.current) clearTimeout(playButtonTimeout.current);
    playButtonTimeout.current = null;
    setShowPlayButton(true);
  };
  const toggleAudio = (i: number) => {
    const shouldMute = i === active ? !muted : false;
    setActive(i);
    setMuted(shouldMute);

    const video = full && i === active ? fullVideoRef.current : videoRefs.current[i];
    if (!video) return;
    video.muted = shouldMute;
    if (!shouldMute && !paused) {
      void video.play().catch((error: unknown) => {
        console.error("Unable to play reel video.", error);
      });
    }
  };
  const seek = (time: number) => {
    setCurrentTime(time);
    const video = videoRefs.current[active];
    if (video && Number.isFinite(video.duration)) video.currentTime = time;
    const fullVideo = fullVideoRef.current;
    if (fullVideo && Number.isFinite(fullVideo.duration)) fullVideo.currentTime = time;
  };

  // Lay the cards out on a 3D arc.
  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".reel");
      const narrow = window.matchMedia("(max-width: 700px)").matches;
      const gap = narrow ? 140 : 235;
      cards.forEach((c, i) => {
        const d = offset(i, active);
        const jumped = prevOff.current[i] !== undefined && Math.abs(prevOff.current[i] - d) > HALF;
        gsap.to(c, {
          x: d * gap,
          z: -Math.abs(d) * 170,
          rotationY: -d * 30,
          scale: 1 - Math.abs(d) * 0.1,
          opacity: 1 - Math.abs(d) * 0.18,
          zIndex: 10 - Math.abs(d),
          duration: jumped ? 0 : 0.9,
          ease: "power3.out",
        });
        prevOff.current[i] = d;
      });
    },
    { scope: root, dependencies: [active] }
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOK, () => {
        gsap.from(".reels-head > *", {
          y: 30, opacity: 0, duration: 0.9, stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  useEffect(() => {
    const section = root.current;
    if (!section) return;

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.25);
    }, { threshold: 0.25 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => {
    if (wheelTimeout.current) clearTimeout(wheelTimeout.current);
    if (playButtonTimeout.current) clearTimeout(playButtonTimeout.current);
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
  }, []);

  useEffect(() => {
    setShowPlayButton(true);
  }, [active]);

  useEffect(() => {
    setCurrentTime(0);
    setMediaDuration(0);
    const video = videoRefs.current[active];
    if (video && Number.isFinite(video.duration) && video.duration > 0) {
      setMediaDuration(video.duration);
    }
  }, [active]);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      video.muted = muted || i !== active;
      if (i === active && !paused && !full && inView) {
        if (video.ended) video.currentTime = 0;
        void video.play().catch((error: unknown) => {
          console.error("Unable to play reel video.", error);
        });
      } else {
        video.pause();
      }
    });

    const fullVideo = fullVideoRef.current;
    if (!fullVideo) return;
    fullVideo.muted = muted;
    if (full && !paused && inView) {
      void fullVideo.play().catch((error: unknown) => {
        console.error("Unable to play reel video.", error);
      });
    } else {
      fullVideo.pause();
    }
  }, [active, paused, full, muted, inView]);

  const cur = reels[active];
  const totalDuration = mediaDuration || parseDuration(cur.dur);
  const progress = totalDuration ? Math.min((currentTime / totalDuration) * 100, 100) : 0;

  return (
    <section id="reels" ref={root} className="section reels">
      <div className="reels-top">
        <div className="reels-head">
          <p className="eyebrow">The Muse reels</p>
          <h2 className="display h2">
            Silk, <span className="grad">in motion.</span>
          </h2>
        </div>
        <div className="reels-side">
          <p className="muted">Five drapes, filmed where they are lived in. Swipe on mobile or use two fingers on a trackpad to browse; tap the centre reel to watch full screen.</p>
          <div className="ctrls">
            <button onClick={prev} aria-label="Previous reel">←</button>
            <button className="dark" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play" : "Pause"}>{paused ? "▶" : "❚❚"}</button>
            <button onClick={next} aria-label="Next reel">→</button>
          </div>
        </div>
      </div>

      <div
        className="reel-stage"
        onPointerDown={(event) => {
          if (event.pointerType !== "touch") return;
          revealControls();
          if ((event.target as HTMLElement).closest("button, input")) return;
          touchStartX.current = event.clientX;
          touchSwiped.current = false;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (event.pointerType === "touch") revealControls();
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
          if (distance < 0) next();
          else prev();
        }}
        onPointerCancel={() => {
          touchStartX.current = null;
          touchSwiped.current = false;
        }}
        onWheel={(event) => {
          if ((event.target as HTMLElement).closest("input")) return;
          if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
          event.preventDefault();
          if (wheelLocked.current) return;

          wheelDistance.current += event.deltaX;
          if (Math.abs(wheelDistance.current) < 40) return;

          if (wheelDistance.current < 0) prev();
          else next();
          wheelDistance.current = 0;
          wheelLocked.current = true;
          wheelTimeout.current = setTimeout(() => {
            wheelLocked.current = false;
          }, 450);
        }}
      >
        {reels.map((r, i) => {
          const isCenter = i === active;
          return (
            <div
              key={r.n}
              className={`reel ${isCenter ? "is-center" : ""} ${controlsVisible && isCenter ? "controls-visible" : ""}`}
              role="button"
              tabIndex={0}
              onClick={() => {
                if (touchSwiped.current) {
                  touchSwiped.current = false;
                  return;
                }
                if (isCenter) setFull(true);
                else setActive(i);
              }}
              onKeyDown={(e) => e.key === "Enter" && (isCenter ? setFull(true) : setActive(i))}
              aria-label={`${r.title}, reel ${r.n}`}
            >
              <video
                ref={(video) => {
                  videoRefs.current[i] = video;
                }}
                src={r.video}
                muted={muted || i !== active}
                playsInline
                preload="none"
                aria-hidden="true"
                onLoadedMetadata={(event) => {
                  if (i === active && Number.isFinite(event.currentTarget.duration)) {
                    setMediaDuration(event.currentTarget.duration);
                  }
                }}
                onTimeUpdate={(event) => {
                  if (i === active) setCurrentTime(event.currentTarget.currentTime);
                }}
                onEnded={() => {
                  if (i === active) next();
                }}
                onPlaying={handleVideoPlaying}
                onPause={handleVideoPause}
              />
              <div className="reel-top">
                <span>● REEL {String(r.n).padStart(2, "0")}</span>
                <div className="reel-controls">
                  <span>{isCenter ? `${formatTime(currentTime)} / ${formatTime(totalDuration)}` : r.dur}</span>
                  <button
                    className="reel-sound"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleAudio(i);
                    }}
                    aria-label={muted || i !== active ? "Turn reel sound on" : "Mute reel"}
                  >
                    {muted || i !== active ? "🔇" : "🔊"}
                  </button>
                </div>
              </div>
              {isCenter && (
                <button
                  type="button"
                  className={`reel-play ${showPlayButton ? "" : "is-hidden"}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    setPaused((isPaused) => !isPaused);
                  }}
                  aria-label={paused ? "Play reel" : "Pause reel"}
                >
                  {paused ? "▶" : "❚❚"}
                </button>
              )}
              <div className="reel-info">
                <small>{r.fabric}</small>
                <b>{r.title}</b>
                <span>{r.place}</span>
                {isCenter && (
                  <div className="reel-bar">
                    <i style={{ width: `${progress}%` }} />
                    <input
                      className="reel-seek"
                      type="range"
                      min="0"
                      max={totalDuration || 1}
                      step="0.1"
                      value={Math.min(currentTime, totalDuration)}
                      onChange={(event) => seek(Number(event.currentTarget.value))}
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`Seek ${r.title}`}
                      aria-valuetext={`${formatTime(currentTime)} of ${formatTime(totalDuration)}`}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {full && (
        <div className="reel-full" data-lenis-prevent onClick={() => setFull(false)} role="dialog" aria-modal="true">
          <button className="detail-close light" onClick={() => setFull(false)}>Close ×</button>
          <div
            className={`reel-full-card ${controlsVisible ? "controls-visible" : ""}`}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(event) => {
              if (event.pointerType === "touch") revealControls();
            }}
            onPointerMove={(event) => {
              if (event.pointerType === "touch") revealControls();
            }}
          >
            <video
              ref={fullVideoRef}
              src={cur.video}
              muted={muted}
              loop
              playsInline
              controls
              preload="metadata"
              onLoadedMetadata={(event) => {
                if (Number.isFinite(event.currentTarget.duration)) {
                  setMediaDuration(event.currentTarget.duration);
                }
              }}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              onPlaying={handleVideoPlaying}
              onPause={handleVideoPause}
            />
            <button
              type="button"
              className={`reel-play reel-full-play ${showPlayButton ? "" : "is-hidden"}`}
              onClick={(event) => {
                event.stopPropagation();
                setPaused((isPaused) => !isPaused);
              }}
              aria-label={paused ? "Play reel" : "Pause reel"}
            >
              {paused ? "▶" : "❚❚"}
            </button>
            <button
              className="reel-sound reel-sound-full"
              onClick={() => toggleAudio(active)}
              aria-label={muted ? "Turn reel sound on" : "Mute reel"}
            >
              {muted ? "🔇" : "🔊"}
            </button>
            <div className="reel-info">
              <small>{cur.fabric}</small>
              <b>{cur.title}</b>
              <span>{cur.place}</span>
              <div className="reel-bar">
                <i style={{ width: `${progress}%` }} />
                <input
                  className="reel-seek"
                  type="range"
                  min="0"
                  max={totalDuration || 1}
                  step="0.1"
                  value={Math.min(currentTime, totalDuration)}
                  onChange={(event) => seek(Number(event.currentTarget.value))}
                  onClick={(event) => event.stopPropagation()}
                  aria-label={`Seek ${cur.title}`}
                  aria-valuetext={`${formatTime(currentTime)} of ${formatTime(totalDuration)}`}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
