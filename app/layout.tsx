import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DeepCareer — AI Recruiter Assistant",
  description:
    "Paste a job description to instantly see how well a candidate fits your role. Powered by AI.",
  openGraph: {
    title: "DeepCareer — AI Recruiter Assistant",
    description:
      "Paste a job description to instantly see how well a candidate fits your role.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
