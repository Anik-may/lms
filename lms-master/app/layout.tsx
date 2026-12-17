import type { Metadata } from "next";
import { Caveat, Red_Hat_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/nav/navbar";
import Footer from "@/components/Footer";

const redHat = Red_Hat_Display({
  variable: "--font-red-hat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: { default: "Premier University — Learning today. Leading tomorrow.", template: "%s · Premier University" },
  description: "Online courses taught by practitioners. Learn at your own pace and track your progress.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${redHat.variable} ${caveat.variable}`}>
      <body className="min-h-dvh">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
