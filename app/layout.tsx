import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import PasswordRecoveryOverlay from "./PasswordRecoveryOverlay";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CATCAPTION — AI Meme Caption Battle",
  description: "Generate AI cat meme captions and vote for the funniest ones.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body><PasswordRecoveryOverlay />{children}</body>
    </html>
  );
}
