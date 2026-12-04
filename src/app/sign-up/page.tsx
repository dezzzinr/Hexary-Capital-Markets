"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthPatternPanel, { AuthPatternBrand } from "@/components/auth-pattern-panel";
import RegisterModal from "@/components/register-modal";
import PlatformPreferences from "@/components/platform-preferences";

export default function SignUpPage() {
  const router = useRouter();
  return <main className="auth-route auth-pattern-page"><div className="auth-pattern-shell">
    <AuthPatternPanel mode="signup"/>
    <section className="auth-pattern-form-panel auth-pattern-signup-panel">
      <AuthPatternBrand className="auth-pattern-mobile-brand"/>
      <div className="auth-pattern-tools"><PlatformPreferences className="auth-route-preferences"/><Link className="auth-route-back" href="/sign-in">Already registered? Sign in</Link></div>
      <RegisterModal standalone onClose={() => router.push("/")} onSwitchToLogin={() => router.push("/sign-in")} onRegistered={() => router.replace("/app")}/>
      <p className="auth-route-foot"><Link href="/">Back to Hexary Capital Markets</Link></p>
    </section>
  </div></main>;
}
