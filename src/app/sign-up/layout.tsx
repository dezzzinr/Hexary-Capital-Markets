import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create an account | Hexary Capital Markets",
  description: "Create a Hexary Capital Markets account to access trading and account features.",
};

export default function SignUpLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
