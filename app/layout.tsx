import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nairobi Happy Church | HCM International",
  description: "A place to belong, grow in faith, and serve God's purpose.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}