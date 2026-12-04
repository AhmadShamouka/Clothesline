import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { ClosetProvider } from "@/components/closet-provider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Clothesline",
  description: "A daily outfit suggestion for work, school, and everyday.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full">
        <ClosetProvider>{children}</ClosetProvider>
      </body>
    </html>
  );
}
