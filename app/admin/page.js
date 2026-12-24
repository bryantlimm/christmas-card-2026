"use client";

import { useState } from "react";
import { loadFriends, saveFriend, isDemo } from "../../lib/store";

const PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "santa";

export default function Admin() {
  const [password, setPassword] = useState("");
  const [friends, setFriends] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    if (password !== PASSWORD) return setError("Wrong password.");
    setBusy(true);
    setError("");
    try {
      setFriends(await loadFriends());
    } catch (err) {
      console.error(err);
      setError("Couldn’t reach Firestore. Check your keys and rules.");
    }
    setBusy(false);
  };

  if (!friends) {
    return (
      <main className="admin">
        <form className="modal" onSubmit={login}>
          <div className="paper">
            <h2>Card editor</h2>
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
            {error && <p className="wrong">{error}</p>}
            <button className="btn" disabled={busy}>{busy ? "Opening…" : "Enter"}</button>
          </div>
        </form>
      </main>
    );
  }

  return (
    <main className="admin">
      <h1>Card editor</h1>
      <p className="subtitle"><a href="/">← View the card</a></p>
      {isDemo && (
        <p className="notice">Demo mode: Firebase keys are missing, so changes are saved in this browser only.</p>
      )}
      {friends.map((f) => <Editor key={f.id} initial={f} />)}
    </main>
  );
}

function Editor({ initial }) {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState("");

  const field = (key) => ({
    value: form[key],
    onChange: (e) => {
      setForm({ ...form, [key]: e.target.value });
      setStatus("Not saved yet");
    },
  });

  const save = async (e) => {
    e.preventDefault();
    setStatus("Saving…");
    try {
      await saveFriend(form);
      setStatus("Saved ✓");
    } catch (err) {
      console.error(err);
      setStatus("Save failed. Check your Firestore rules.");
    }
  };

  return (
    <form className="modal" onSubmit={save}>
      <div className="paper">
        <img className="avatar" src={`/photo${form.id}.png`} alt="" />
        <h2>{form.name || `Friend ${form.id}`}</h2>
        <label>Name<input {...field("name")} /></label>
        <label>Security question<input {...field("question")} /></label>
        <label>Answer<input {...field("answer")} /></label>
        <label>Page 2 text (short)<textarea rows={3} {...field("note")} /></label>
        <label>Page 3 letter<textarea rows={6} {...field("message")} /></label>
        <p className="hint">Page 1 photos: put friend{form.id}_photo1.jpg, friend{form.id}_photo2.jpg … in the public folder.</p>
        <button className="btn">Save</button>
        <p className="status" role="status">{status}</p>
      </div>
    </form>
  );
}
