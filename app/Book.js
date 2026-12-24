"use client";

import { useEffect, useRef, useState } from "react";

const MAX_PHOTOS = 12;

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
  const touch = useRef(null);

  // Pages that have nothing in them are skipped.
  const pages = [];
  if (photos?.length) pages.push("photos");
  if (friend.note.trim()) pages.push("note");
  pages.push("letter");

  const go = (d) => {
    const next = page + d;
    if (next < 0 || next >= pages.length) return;
    setDir(d);
    setPage(next);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!photos) return <div className="book"><p className="loading">Opening…</p></div>;

  const current = pages[page];
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    // Only count clear sideways swipes, so scrolling the letter still works.
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  };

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
        <span>{page + 1} / {pages.length}</span>
        <button onClick={() => go(1)} disabled={page === pages.length - 1} aria-label="Next page">›</button>
      </nav>
    </div>
  );
}
