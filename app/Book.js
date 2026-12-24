"use client";

import { useEffect, useRef, useState } from "react";

const MAX_PHOTOS = 12;

// kind: title / number / item / finale. ms is how long the line stays on screen.
const INTRO = [
  { kind: "title", text: "top 5 most beautiful things in this world:", ms: 4200 },
  { kind: "number", text: "number 5", ms: 1800 },
  { kind: "item", text: "flowers!!", ms: 2800 },
  { kind: "number", text: "number 4", ms: 1800 },
  { kind: "item", text: "sunsets!!", ms: 2800 },
  { kind: "number", text: "number 3", ms: 1800 },
  { kind: "item", text: "rainbows!!", ms: 2800 },
  { kind: "number", text: "number 2", ms: 1800 },
  { kind: "item", text: "friendship!!", ms: 2800 },
  { kind: "number", text: "number 1", ms: 2600 },
  { kind: "finale", text: "YOU!!!", ms: 3200 }, // after this the Next button unlocks
];

const COLORS = ["#c1272d", "#47602b", "#d9b14a", "#7a93a7", "#c98aa0", "#e8dcc0"];

// Pieces of confetti. "burst" explodes from the middle, "left"/"right"
// are party poppers firing from the bottom corners.
function Confetti({ count, mode }) {
  const pieces = Array.from({ length: count }, (_, i) => {
    const rnd = (k) => {
      const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    let angle, dist;
    if (mode === "burst") {
      angle = rnd(1) * Math.PI * 2;
      dist = 60 + rnd(2) * 90;
    } else {
      const lean = 0.12 + rnd(1) * 0.8;
      angle = -Math.PI / 2 + (mode === "left" ? lean : -lean);
      dist = 180 + rnd(2) * 300;
    }
    return {
      "--dx": `${Math.cos(angle) * dist}px`,
      "--dy": `${Math.sin(angle) * dist}px`,
      "--rot": `${(rnd(3) - 0.5) * 900}deg`,
      "--delay": `${rnd(4) * (mode === "burst" ? 0.15 : 0.35)}s`,
      width: `${5 + rnd(5) * 5}px`,
      height: `${9 + rnd(6) * 8}px`,
      borderRadius: rnd(7) > 0.7 ? "50%" : "1px",
      background: COLORS[i % COLORS.length],
    };
  });
  return (
    <div className={`confetti-origin ${mode}`} aria-hidden="true">
      {pieces.map((style, i) => <span key={i} className="piece" style={style} />)}
    </div>
  );
}

// Looks for /friend{id}_photo1.jpg, photo2.jpg ... in the public folder
// and stops at the first one that is missing.
const EXTENSIONS = ["jpg", "JPG", "jpeg", "JPEG", "png", "PNG"];

function tryLoad(src) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(true);
    im.onerror = () => res(false);
    im.src = src;
  });
}

function usePhotos(id) {
  const [photos, setPhotos] = useState(null);
  useEffect(() => {
    let dead = false;
    (async () => {
      const found = [];
      for (let n = 1; n <= MAX_PHOTOS; n++) {
        let hit = null;
        for (const ext of EXTENSIONS) {
          const src = `/friend${id}_photo${n}.${ext}`;
          if (await tryLoad(src)) { hit = src; break; }
        }
        if (!hit) break;
        found.push(hit);
      }
      if (!dead) setPhotos(found);
    })();
    return () => { dead = true; };
  }, [id]);
  return photos;
}

export default function Book({ friend, onClose }) {
  const photos = usePhotos(friend.id);
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState(1);
  const [introStep, setIntroStep] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const touch = useRef(null);

  // Pages that have nothing in them are skipped.
  const pages = ["intro"];
  if (photos?.length) pages.push("photos");
  if (friend.note.trim()) pages.push("note");
  pages.push("letter");
  const current = pages[page];

  const go = (d) => {
    if (page === 0 && !introDone) return;
    const next = page + d;
    if (next < 0 || next >= pages.length) return;
    setDir(d);
    setPage(next);
  };

  const skipIntro = () => {
    setIntroDone(true);
    setDir(1);
    setPage(1);
  };

  useEffect(() => {
    if (current !== "intro" || introDone) return;
    const timer = setTimeout(() => {
      if (introStep === INTRO.length - 1) setIntroDone(true);
      else setIntroStep(introStep + 1);
    }, INTRO[introStep].ms);
    return () => clearTimeout(timer);
  }, [current, introDone, introStep]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!photos) return <div className="book"><p className="loading">Opening…</p></div>;

  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    // Only count clear sideways swipes, so scrolling the letter still works.
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  };

  const line = INTRO[introStep];

  return (
    <div className="book" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
      <button className="close" onClick={onClose} aria-label="Close">×</button>

      <div
        className="leaf"
        key={current}
        data-dir={dir}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={onTouchEnd}
      >
        {current === "intro" && (
          <div className="page opener">
            <div className={`opener-stage ${line.kind === "finale" ? "finale-stage" : ""}`} key={introStep}>
              <p
                className={`opener-line ${line.kind}`}
                style={{ animationDuration: `${line.ms}ms` }}
                aria-live="polite"
              >
                {line.text}
              </p>
              {line.kind === "item" && <Confetti count={18} mode="burst" />}
              {line.kind === "finale" && (
                <>
                  <img className="finale-guy" src="/silly-silly-guy.gif" alt="A little character celebrating" />
                  <Confetti count={46} mode="burst" />
                  <Confetti count={34} mode="left" />
                  <Confetti count={34} mode="right" />
                  <span className="popper left" aria-hidden="true">🎉</span>
                  <span className="popper right" aria-hidden="true">🎉</span>
                </>
              )}
            </div>
            {!introDone && <button className="skip" onClick={skipIntro}>Skip</button>}
          </div>
        )}

        {current === "photos" && (
          <div className="page photos">
            <div className="polaroids">
              {photos.map((src, i) => (
                <figure key={src} style={{ "--tilt": `${((i * 7) % 9) - 4}deg` }}>
                  <img src={src} alt={`Memory ${i + 1}`} />
                </figure>
              ))}
            </div>
          </div>
        )}

        {current === "note" && (
          <div className="page note">
            <img src="/tree1.png" alt="" />
            <p>{friend.note}</p>
          </div>
        )}

        {current === "letter" && (
          <div className="page letter">
            <div className="scroll">
              <h2>Dear {friend.name || "friend"},</h2>
              <p className="message">{friend.message || "Merry Christmas!"}</p>
              <img className="last-tree" src="/tree3.png" alt="" />
              <p className="sign">Merry Christmas</p>
            </div>
          </div>
        )}
      </div>

      <nav className="pager">
        <button onClick={() => go(-1)} disabled={page === 0} aria-label="Previous page">‹</button>
        <span>{page === 0 ? 0 : page} / {pages.length - 1}</span>
        <button
          className={page === 0 ? "pager-next" : ""}
          onClick={() => go(1)}
          disabled={page === 0 ? !introDone : page === pages.length - 1}
          aria-label="Next page"
        >
          {page === 0 ? "Next" : "›"}
        </button>
      </nav>
    </div>
  );
}