import type { Metadata } from "next";
import "../styles/globals.css";
import Sidebar from "../components/Sidebar";

export const metadata: Metadata = {
  title: "Talent Review",
  description: "AI Talent Review System — Phase 1 scaffold",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <Sidebar />
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
