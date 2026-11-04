"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

export default function PasswordRecoveryOverlay() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Supabase email recovery currently redirects to the public site's root.
    // Detect it before returning the user to the ordinary homepage.
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const isRecovery = hash.get("type") === "recovery";
    if (isRecovery) setRecovery(true);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    if (isRecovery) {
      supabase.auth.getSession().then(({ data, error }) => {
        if (error) setMessage("This link may have expired. Request another password reset email.");
        else if (!data.session) setMessage("Recovery link is being verified. If it has expired, request a new email.");
      });
    }
    return () => subscription.unsubscribe();
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8) { setMessage("Please use at least 8 characters."); return; }
    if (password !== confirmPassword) { setMessage("Passwords do not match."); return; }
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { setMessage(error.message); return; }
    window.history.replaceState(null, "", window.location.pathname);
    setDone(true);
    setMessage("Your password has been updated successfully. You can now sign in to Prompt Studio.");
    await supabase.auth.signOut();
  }

  if (!recovery) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 999999, background: "#f7f8fc", display: "grid", placeItems: "center", padding: 20, color: "#1b2740", fontFamily: "Arial, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 460, borderRadius: 18, padding: 34, background: "white", boxShadow: "0 20px 65px #182b4b19" }}>
        <div style={{ color: "#7459e8", fontSize: 13, letterSpacing: 2, fontWeight: 800 }}>CATCAPTION · ACCOUNT SECURITY</div>
        <h1 style={{ fontSize: 32, margin: "20px 0 8px" }}>Reset your password</h1>
        <p style={{ lineHeight: 1.6, color: "#68768a" }}>Choose a new password for your existing Supabase account. It will also work on Prompt Studio.</p>
        {!done && <form onSubmit={submit}>
          <label htmlFor="new-password" style={{ display: "block", marginTop: 20, marginBottom: 7, fontWeight: 700 }}>New password</label>
          <input id="new-password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} style={{ width: "100%", padding: 13, border: "1px solid #ccd4e0", borderRadius: 9, color: "#1b2740", background: "white" }} />
          <label htmlFor="confirm-password" style={{ display: "block", marginTop: 18, marginBottom: 7, fontWeight: 700 }}>Confirm new password</label>
          <input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={8} style={{ width: "100%", padding: 13, border: "1px solid #ccd4e0", borderRadius: 9, color: "#1b2740", background: "white" }} />
          <button type="submit" disabled={busy} style={{ width: "100%", marginTop: 24, border: "none", borderRadius: 9, padding: 14, background: "#7058e8", color: "white", fontSize: 15, fontWeight: 750, cursor: "pointer" }}>{busy ? "Updating…" : "Update password"}</button>
        </form>}
        {message && <p role="status" style={{ marginTop: 17, color: done ? "#166534" : "#b45309" }}>{message}</p>}
        {done && <a href="https://prompt-chain-studio-bl3182-5243.vercel.app" style={{ display: "block", marginTop: 18, color: "#7058e8", fontWeight: 700 }}>Go to Prompt Studio →</a>}
      </div>
    </div>
  );
}
