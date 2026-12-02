import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAdmin, hashToken } from "@/lib/auth";
import { appUrl, passwordResetEmailHtml, sendEmail } from "@/lib/email-server";

export const dynamic = "force-dynamic";
const bad = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return bad("System access required.", 403);

    const { id } = await params;
    const [user] = await db.select({ id: users.id, name: users.name, email: users.email, isDemo: users.isDemo }).from(users).where(eq(users.id, id)).limit(1);
    if (!user) return bad("User not found.", 404);
    if (user.isDemo || !user.email) return bad("A password reset requires a registered user with an email address.");

    const base = appUrl();
    if (!base) return bad("Password reset is unavailable. Configure the public app URL before sending reset emails.", 503);
    try {
      const url = new URL(base);
      if (!["https:", ...(process.env.NODE_ENV !== "production" ? ["http:"] : [])].includes(url.protocol)) throw new Error("Invalid reset URL protocol");
    } catch {
      return bad("Password reset is unavailable. Check the public app URL configuration.", 503);
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);
    const now = Date.now();
    const [issued] = await db.update(users).set({
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: new Date(now + 30 * 60 * 1000),
    }).where(and(
      eq(users.id, id),
      eq(users.isDemo, false),
      eq(users.email, user.email),
      or(isNull(users.resetTokenExpiresAt), lt(users.resetTokenExpiresAt, new Date(now + 29 * 60 * 1000))),
    )).returning({ id: users.id });
    if (!issued) return bad("A reset link was requested recently. Wait one minute and try again.", 429);

    const { html, text } = passwordResetEmailHtml({ name: user.name, token });
    const delivery = await sendEmail({ to: user.email, subject: "Reset your Hexary Capital Markets password", html, text });
    if (delivery.status !== "sent") {
      await db.update(users).set({ resetTokenHash: null, resetTokenExpiresAt: null }).where(and(eq(users.id, id), eq(users.resetTokenHash, tokenHash)));
      if (delivery.status === "stubbed") return NextResponse.json({ success: true, delivery: "unconfigured" });
      return bad("The reset email could not be delivered. Check email service configuration and try again.", 502);
    }

    return NextResponse.json({ success: true, delivery: "sent" });
  } catch (error) {
    console.error("Admin request password reset:", error);
    return bad("Unable to request this password reset.", 500);
  }
}
