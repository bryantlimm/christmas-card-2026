"use client";

import { useEffect, useState } from "react";
import { loadFriends, IDS } from "../lib/store";

const TREES = [1, 2, 3];

// Ignore capital letters and extra spaces when checking answers.
const clean = (s) => s.trim().replace(/\s+/g, " ").toLowerCase();

export default function Home() {
  const [friends, setFriends] = useState(null);
  const [error, setError] = useState(false);
  const [openId, setOpenId] = useState(null);

  const load = () => {
    setError(false);
    loadFriends().then(setFriends).catch((e) => {
      console.error(e);
      setError(true);
    });
  };
  useEffect(load, []);

  const open = friends?.find((f) => f.id === openId);

  return (
    <main className="home">
      <div className="stage">
        <h1>Merry<br />Christmas</h1>

        {TREES.map((n) => (
          <img key={n} className={`tree tree${n}`} src={`/tree${n}.png`} alt="" />
        ))}

        {IDS.map((id, i) => {
          const name = friends?.[i].name || `Friend ${id}`;
          return (
            <div key={id} className={`skier skier${id}`}>
              <button onClick={() => setOpenId(id)} disabled={!friends} aria-label={`Open ${name}'s card`}>
                <img src={`/photo${id}.png`} alt={name} />
              </button>
              <span className="tag">← {name}</span>
            </div>
          );
        })}
      </div>

      {error && (
        <p className="notice">
          The cards couldn’t be loaded. <button onClick={load}>Try again</button>
        </p>
      )}

      {open && <CardModal key={open.id} friend={open} onClose={() => setOpenId(null)} />}
    </main>
  );
}

// Tree 1, skier, tree 2 ... shown on the question and message cards.
function Scene({ id }) {
  return (
    <div className="scene" aria-hidden="true">
      <img src="/tree2.png" alt="" />
      <img className="me" src={`/photo${id}.png`} alt="" />
      <img src="/tree1.png" alt="" />
    </div>
  );
}

function CardModal({ friend, onClose }) {
  const [guess, setGuess] = useState("");
  const [wrong, setWrong] = useState(0);
  const [solved, setSolved] = useState(false);
  const ready = friend.question.trim() && friend.answer.trim();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (clean(guess) === clean(friend.answer)) setSolved(true);
    else setWrong((n) => n + 1);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="paper">
          <button className="close" onClick={onClose} aria-label="Close">×</button>
          <Scene id={friend.id} />

          {!ready ? (
            <p>This card is still being written. Check back soon!</p>
          ) : solved ? (
            <div className="reveal">
              <h2>Dear {friend.name || "friend"},</h2>
              <p className="message">{friend.message || "Merry Christmas!"}</p>
              <img className="last-tree" src="/tree3.png" alt="" />
              <p className="sign">Merry Christmas</p>
            </div>
          ) : (
            <form onSubmit={submit}>
              <h2>Before you open it…</h2>
              <label htmlFor="guess">{friend.question}</label>
              <input id="guess" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Your answer" autoComplete="off" autoFocus />
              {wrong > 0 && (
                <p key={wrong} className="wrong">Not quite, try again.</p>
              )}
              <button className="btn" disabled={!guess.trim()}>Open my card</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
