import { LoadingOverlayProvider } from "@/components/LoadingOverlayProvider";
import { Nav } from "@/components/Nav";
import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display-serif",
});

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans-body",
});

export const metadata: Metadata = {
  title: "Debriefer — Event intelligence",
  description:
    "Capture learnings, people, and ideas from hackathons, pitch nights, and Bay Area events.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} h-full`}>
      <body className="font-sans min-h-full flex flex-col antialiased">
        <LoadingOverlayProvider>
          <Nav />
          <div className="flex flex-1 flex-col">{children}</div>
        </LoadingOverlayProvider>
      </body>
    </html>
  );
}
