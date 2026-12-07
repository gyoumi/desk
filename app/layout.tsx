import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";

const font = Space_Grotesk({
  subsets: ["latin"],
  variable: "--desk-font",
});

export const metadata: Metadata = {
  title: "Desk",
  description: "Local live ticket progress board.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className={font.variable}>{children}</body>
    </html>
  );
}
