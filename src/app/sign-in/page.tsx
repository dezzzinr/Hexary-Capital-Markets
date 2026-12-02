"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole } from "lucide-react";
import HexaryMark from "@/components/hexary-mark";
import PlatformPreferences from "@/components/platform-preferences";

export default function SignInPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [next, setNext] = useState("/app");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("next");
    if (requested?.startsWith("/") && !requested.startsWith("//")) setNext(requested);
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = resetMode
        ? { action: "requestPasswordReset", identifier: identifier.trim() }
        : { action: "login", identifier: identifier.trim(), password };
      const response = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to complete this request.");
      if (resetMode) setResetSent(true);
      else router.replace(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return <main className="auth-route">
    <header className="auth-route-header">
      <Link className="auth-route-brand" href="/"><span className="brand-icon"><HexaryMark size={23}/></span><span><strong>Hexary</strong><small>CAPITAL MARKETS</small></span></Link>
      <div><PlatformPreferences className="auth-route-preferences"/><Link className="auth-route-back" href="/">Back to home</Link></div>
    </header>
    <section className="auth-route-card">
      <div className="auth-route-kicker"><LockKeyhole size={14}/> SECURE ACCOUNT ACCESS</div>
      <h1>{resetMode ? "Reset your password" : "Welcome back"}</h1>
      <p className="auth-route-intro">{resetMode ? "Enter your email or username and we’ll send a reset link if it matches an account." : "Sign in to continue to your Hexary Capital Markets account."}</p>
      {resetSent ? <div className="auth-route-success"><strong>Check your email</strong><p>If an account matches those details, a password reset link has been sent. The link expires in 30 minutes.</p><button className="auth-route-text-button" onClick={() => { setResetMode(false); setResetSent(false); }}>Back to sign in</button></div> : <form className="auth-route-form" onSubmit={submit}>
        <label className="input-label" htmlFor="auth-identifier">Email or username</label>
        <input id="auth-identifier" className="text-input" autoComplete="username" value={identifier} onChange={event => setIdentifier(event.target.value)} placeholder="you@example.com or username" required/>
        {!resetMode && <>
          <label className="input-label" htmlFor="auth-password">Password</label>
          <input id="auth-password" className="text-input" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter your password" required/>
          <button type="button" className="auth-route-text-button auth-route-forgot" onClick={() => { setResetMode(true); setError(""); }}>Forgot password?</button>
        </>}
        {resetMode && <button type="button" className="auth-route-text-button auth-route-forgot" onClick={() => { setResetMode(false); setError(""); }}>Back to sign in</button>}
        {error && <p className="form-error-text" role="alert">{error}</p>}
        <button className="primary-btn full-btn" disabled={busy}>{busy ? (resetMode ? "Sending link…" : "Signing in…") : (resetMode ? "Email reset link" : "Sign in")}<ArrowRight size={17}/></button>
      </form>}
      {!resetMode && <div className="auth-route-switch">New to Hexary Capital Markets? <Link href="/sign-up">Create an account</Link></div>}
      <div className="modal-security"><LockKeyhole size={14}/> Your account is secured with encrypted credentials</div>
    </section>
    <p className="auth-route-foot">Explore public markets without signing in. <Link href="/markets">View markets</Link></p>
  </main>;
}
