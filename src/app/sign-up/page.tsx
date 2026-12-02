"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import HexaryMark from "@/components/hexary-mark";
import RegisterModal from "@/components/register-modal";
import PlatformPreferences from "@/components/platform-preferences";

export default function SignUpPage() {
  const router = useRouter();
  return <main className="auth-route auth-route-sign-up">
    <header className="auth-route-header">
      <Link className="auth-route-brand" href="/"><span className="brand-icon"><HexaryMark size={23}/></span><span><strong>Hexary</strong><small>CAPITAL MARKETS</small></span></Link>
      <div><PlatformPreferences className="auth-route-preferences"/><Link className="auth-route-back" href="/sign-in">Already registered? Sign in</Link></div>
    </header>
    <RegisterModal standalone onClose={() => router.push("/")} onSwitchToLogin={() => router.push("/sign-in")} onRegistered={() => router.replace("/app")}/>
    <p className="auth-route-foot"><ArrowLeft size={14}/><Link href="/">Back to Hexary Capital Markets</Link></p>
  </main>;
}
