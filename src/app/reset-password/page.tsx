"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole } from "lucide-react";
import HexaryMark from "@/components/hexary-mark";
import { ConfirmProvider, useConfirm } from "@/components/confirm-provider";
import PlatformPreferences from "@/components/platform-preferences";

function ResetPasswordForm() {
  const params = useSearchParams();
  const confirm = useConfirm();
  const [token, setToken] = useState(() => params.get("token") ?? "");
  const [tokenDraft, setTokenDraft] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (token) window.history.replaceState(window.history.state, "", "/reset-password");
  }, [token]);

  const continueWithToken = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const value = tokenDraft.trim().toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(value)) return setError("Enter the 64-character reset token from your email.");
    setToken(value);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^[a-f0-9]{64}$/.test(token)) return setError("This reset link is missing a valid token. Request a new link or paste the token from your email.");
    if (newPassword.length < 8 || newPassword.length > 256) return setError("Use a password between 8 and 256 characters.");
    if (newPassword !== confirmPassword) return setError("Passwords do not match.");
    if (!(await confirm({ title: "Reset your password?", message: "You'll need this new password the next time you sign in." }))) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "resetPasswordWithToken", token, newPassword }) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "This reset link is invalid or has expired.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-modal" style={{ margin: "0 auto" }}>
      <div className="modal-brand"><div className="brand-icon"><HexaryMark size={22}/></div><span className="brand-wordmark"><strong>Hexary</strong><small>Capital Markets</small></span></div>
      {!done ? <>
        <h2>Reset your password</h2>
        <p>{token ? "Choose a strong new password to secure your account." : "Paste the reset token from your email, or open the reset link again."}</p>
        {!token ? <form onSubmit={continueWithToken}>
          <label className="input-label" htmlFor="reset-token">Reset token</label>
          <input id="reset-token" className="text-input" type="text" autoComplete="off" spellCheck={false} placeholder="Paste your 64-character token" value={tokenDraft} onChange={e => setTokenDraft(e.target.value.replace(/[^a-fA-F0-9]/g, "").slice(0, 64))} required maxLength={64}/>
          {error && <p className="form-error-text" role="alert">{error}</p>}
          <button className="primary-btn full-btn" disabled={tokenDraft.length !== 64}>Continue<ArrowRight size={17}/></button>
        </form> : <form onSubmit={submit}>
          <label className="input-label" htmlFor="reset-new-password">New password</label>
          <div style={{ position: "relative" }}><input id="reset-new-password" className="text-input" style={{ paddingRight: 44 }} type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={8} maxLength={256}/><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(v => !v)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", border: 0, background: "transparent", color: "var(--muted)", padding: 4 }}>{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>
          <label className="input-label" htmlFor="reset-confirm-password">Confirm new password</label>
          <input id="reset-confirm-password" className="text-input" type="password" autoComplete="new-password" placeholder="Re-enter your password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={8} maxLength={256}/>
          <p className="input-hint">Use at least 8 characters. Your existing sessions will be signed out.</p>
          {error && <p className="form-error-text" role="alert">{error}</p>}
          <button className="primary-btn full-btn" disabled={submitting}>{submitting ? "Updating…" : "Update password"}<ArrowRight size={17}/></button>
        </form>}
        {!token && <p className="input-hint" style={{ marginTop: 14 }}>Need another link? Go to sign in and choose “Forgot password”.</p>}
      </> : <>
        <h2>Password updated</h2>
        <p>Your password has been reset. You can now close this tab and sign in with your new password.</p>
        <Link className="primary-btn full-btn" href="/app" style={{ textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Check size={17} /> Go to Hexary Capital Markets</Link>
      </>}
      <div className="modal-security"><LockKeyhole size={14} /> Your account is secured with encrypted credentials</div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <ConfirmProvider>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", padding: "24px 16px" }}>
          <div className="reset-password-shell"><PlatformPreferences className="reset-platform-preferences"/><Suspense fallback={null}><ResetPasswordForm /></Suspense></div>
        </div>
    </ConfirmProvider>
  );
}
