import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "CricWorldz",
  description: "Cricket live scores, schedules, profiles, news, and alerts",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

