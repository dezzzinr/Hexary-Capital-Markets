"use client";
import Link from "next/link";
import HexaryMark from "@/components/hexary-mark";

export function AuthPatternBrand({ className = "" }: { className?: string }) {
  return <Link className={`auth-pattern-brand ${className}`} href="/" aria-label="Hexary Capital Markets home"><span className="auth-pattern-brand-icon"><HexaryMark size={21}/></span><span><strong>Hexary</strong><small>CAPITAL MARKETS</small></span></Link>;
}

export default function AuthPatternPanel({ mode }: { mode: "signin" | "signup" }) {
  const signup = mode === "signup";
  const steps = signup ? ["Sign up for your account", "Set up your workspace", "Set up your profile"] : ["Sign in securely", "Review your workspace", "Explore the markets"];
  return <aside className="auth-pattern-welcome">
    <div className="auth-pattern-welcome-copy"><span>{signup ? "GET STARTED" : "YOUR ACCOUNT"}</span><h2>{signup ? "Get Started with Us" : "Welcome back"}</h2><p>{signup ? "Complete these easy steps to set up your account." : "Pick up where you left off and stay connected to your markets."}</p></div>
    <div className="auth-pattern-steps">{steps.map((step, i) => <div className={`auth-pattern-step ${i === 0 ? "current" : ""}`} key={step}><span>{i + 1}</span><p>{step}</p></div>)}</div>
    <div className="auth-pattern-panel-foot">A clearer view of your financial workspace.</div>
  </aside>;
}
